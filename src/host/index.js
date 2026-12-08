/**
 * dsh-gapcode — host half.
 * ماژول سمت هاست برای مدیریت اتصال GapCode، احراز هویت توکن/API Key و فهرست مدل‌ها
 */
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { spawn } from 'node:child_process'

export const name = 'gapcode'
export const inject = ['webServer', 'connection']

const ROUTE = '/gapcode/api'
const GAPCODE_API_BASE = 'https://api.gapgpt.ir/v1'

// ── مسیرها و آدرس‌ها — قابل حمل بین لینوکس، مک و ویندوز ──────────────────
// 🔴 قبلاً این‌ها به یک پوشهٔ خانهٔ ثابت و یک دروازهٔ داکری هاردکد شده بودند و
//    پلاگین فقط روی همان سرور جواب می‌داد. حالا از متغیر محیطی و پوشهٔ خانهٔ
//    کاربر ساخته می‌شوند تا روی هر سیستمی نصب شود.

/** پوشهٔ دادهٔ DSH. */
function resolveDshHome() {
  if (process.env.DSH_HOME) return process.env.DSH_HOME
  const home = os.homedir() || process.env.HOME || process.env.USERPROFILE || ''
  if (!home) return path.join(process.cwd(), '.dsh')
  return path.join(home, '.dsh')
}

const DSH_HOME = resolveDshHome()

/** پروفایل فعال: از `DSH_PROFILE`، وگرنه web/desktop، وگرنه اولین موجود. */
function resolveProfile() {
  if (process.env.DSH_PROFILE) return process.env.DSH_PROFILE
  try {
    const dir = path.join(DSH_HOME, 'profiles')
    const names = fs.readdirSync(dir).filter(name => {
      try {
        return fs.statSync(path.join(dir, name)).isDirectory()
      } catch {
        return false
      }
    })
    for (const preferred of ['web', 'desktop']) {
      if (names.includes(preferred)) return preferred
    }
    if (names.length) return names[0]
  } catch {
    /* پوشهٔ پروفایل‌ها نخواندنی */
  }
  return 'web'
}

const PROFILE = resolveProfile()

/**
 * آدرس بریج GapCode.
 * روی سرور داکری، `172.18.0.1` دروازهٔ میزبان است. روی سیستم لوکال بریجی
 * نیست؛ پلاگین بدون آن هم کار می‌کند (کلید دستی از فایل اعتبارنامه خوانده
 * می‌شود) و فقط دکمهٔ ورود OAuth به بریج نیاز دارد.
 */
const BRIDGE_API_BASE = process.env.GAPCODE_BRIDGE_URL
  || 'http://172.18.0.1:8085/api/gapcode'

const CREDENTIALS_FILE = process.env.GAPCODE_CREDENTIALS
  || path.join(DSH_HOME, '.credentials.yaml')

const PATCH_FILE = path.join(DSH_HOME, 'profiles', PROFILE, 'cordis.patch.yml')
const ROOT_PATCH_FILE = path.join(DSH_HOME, 'cordis.patch.yml')
/** پوشهٔ دادهٔ خود پلاگین (مسیر دستی CLI این‌جا ذخیره می‌شود). */
const PLUGIN_DIR = process.env.GAPCODE_PLUGIN_DIR
  || path.join(DSH_HOME, 'plugins', 'dsh-gapcode')
const PLUGIN_DATA_DIR = path.join(PLUGIN_DIR, 'data')

/** فایل پشتیبانِ وضعیت فعال/غیرفعال یک provider. */
function disabledFile(providerId) {
  return path.join(DSH_HOME, `.disabled-${providerId}.json`)
}

function maskKey(key) {
  if (!key || typeof key !== 'string') return ''
  const trimmed = key.trim()
  if (trimmed.startsWith('eyJ') || trimmed.length > 80) {
    return `JWT-Token (${trimmed.slice(0, 10)}...${trimmed.slice(-6)})`
  }
  if (trimmed.length <= 10) return '***'
  return `${trimmed.slice(0, 7)}***${trimmed.slice(-4)}`
}

function readApiKey() {
  try {
    if (fs.existsSync(CREDENTIALS_FILE)) {
      const content = fs.readFileSync(CREDENTIALS_FILE, 'utf8')
      const m1 = content.match(/GAPCODE_API_KEY:\s*(\S+)/)
      if (m1 && m1[1]) {
        if (m1[1] === '__LOGGED_OUT__') return ''
        return m1[1]
      }
      const m2 = content.match(/GAPGPT_WEB_API_KEY:\s*(\S+)/)
      if (m2 && m2[1]) return m2[1]
    }
  } catch (e) {}
  return process.env.GAPCODE_API_KEY || process.env.GAPGPT_WEB_API_KEY || ''
}

function saveApiKey(newKey) {
  const val = (newKey && newKey.trim()) ? newKey.trim() : '__LOGGED_OUT__'
  try {
    let content = fs.existsSync(CREDENTIALS_FILE) ? fs.readFileSync(CREDENTIALS_FILE, 'utf8') : 'version: 1\nrefs:\n'
    if (content.includes('GAPCODE_API_KEY:')) {
      content = content.replace(/GAPCODE_API_KEY:[^\r\n]*/g, `GAPCODE_API_KEY: ${val}`)
    } else if (content.includes('refs:')) {
      content = content.replace(/refs:\s*(\r?\n)/, `refs:\n  GAPCODE_API_KEY: ${val}\n`)
    } else {
      content += `\nrefs:\n  GAPCODE_API_KEY: ${val}\n`
    }
    fs.writeFileSync(CREDENTIALS_FILE, content, { encoding: 'utf8', mode: 0o600 })
    return true
  } catch (err) {
    console.error('dsh-gapcode: Failed to save API key:', err)
    return false
  }
}

function readCurrentDefaultModel() {
  try {
    const patchPath = PATCH_FILE
    if (fs.existsSync(patchPath)) {
      const content = fs.readFileSync(patchPath, 'utf8')
      const m = content.match(/- id: agent-default-model\s*\n\s*config:\s*\n\s*provider:\s*(\S+)\s*\n\s*model:\s*(\S+)/)
      if (m) {
        return { provider: m[1], model: m[2] }
      }
    }
  } catch (e) {}
  return { provider: 'gapcode', model: 'gpt-6.1-sol' }
}

function isProviderEnabled(ctx, providerId = 'gapcode') {
  const editor = ctx?.get?.('configEditor')
  if (editor) {
    try {
      const rows = editor.configuration()
      const row = rows.find(item => item.entry.options.id === 'llm-pi-ai')
      const providers = row?.override?.providers ?? row?.inherited?.providers ?? {}
      return Boolean(providers[providerId])
    } catch {}
  }
  try {
    const patchPath = PATCH_FILE
    if (!fs.existsSync(patchPath)) return false
    const content = fs.readFileSync(patchPath, 'utf8')
    return new RegExp(`^      ${providerId}:`, 'm').test(content)
  } catch (e) {
    return true
  }
}

/**
 * مدل‌هایی که نقش `developer` را قبول نمی‌کنند و باید `system` بگیرند.
 *
 * 🔴 چرا؟ DSH دستورالعمل‌ها را با نقش `developer` می‌فرستد. Claude (Anthropic)
 *    و Kimi/Moonshot آن را رد می‌کنند و کاربر HTTP 400
 *    «Unexpected role "developer"» می‌گیرد. DSH برای همین
 *    `compat.supportsDeveloperRole` را دارد.
 */
const NEEDS_SYSTEM_ROLE = [
  'claude-haiku', 'claude-opus-4-8', 'claude-opus-5', 'claude-sonnet-5',
  'claude-fable-5-2', 'claude-sonnet-4-5',
  'k3', 'kimi-',
]

function modelNeedsSystemRole(id) {
  const lower = String(id).toLowerCase()
  if (lower === 'k3') return true
  // «claude-opus-5-5» و «claude-fable-5/5-1» تست شده‌اند و developer را قبول دارند
  if (lower === 'claude-opus-5-5' || lower === 'claude-fable-5' || lower === 'claude-fable-5-1') return false
  return NEEDS_SYSTEM_ROLE.some(prefix => lower.startsWith(prefix))
}

/**
 * پیکربندی پیش‌فرض provider گپ‌کد.
 *
 * @param {string[]} discoveredIds - مدل‌هایی که API برگردانده.
 */
function defaultGapcodeProvider(discoveredIds = []) {
  // اگر API جواب نداد، مدل‌هایی که **واقعاً تست شده‌اند** و با
  // openai-completions کار می‌کنند. (۸ مدل دیگر — gemini-*، *-high/low/medium،
  // gpt-image-2، claude-sonnet-4-5 — با این API خطا می‌دهند و عمداً نیستند.)
  const fallback = [
    'deepseek-v4.1-flash', 'deepseek-v4-flash',
    'claude-sonnet-5-5', 'claude-sonnet-5', 'claude-sonnet-4-6',
    'claude-opus-5-5', 'claude-opus-5', 'claude-opus-4-8', 'claude-opus-4-7',
    'claude-haiku-5-5', 'claude-haiku-4-5',
    'gpt-6.1-sol', 'gpt-6.2-sol', 'gpt-6-sol', 'gpt-6-luna', 'gpt-6-astra',
    'gpt-6.1-terra', 'gpt-6.2-astra',
    'gpt-5.6-sol', 'gpt-5.6-terra', 'gpt-5.6-luna', 'gpt-5.5',
    'glm-5.3', 'glm-5.3-flash', 'k3',
  ]
  const ids = Array.isArray(discoveredIds) && discoveredIds.length ? discoveredIds : fallback
  return {
    apiKeyEnv: 'GAPCODE_API_KEY',
    api: 'openai-completions',
    baseURL: GAPCODE_API_BASE,
    models: ids.map(id => {
      const model = {
        id,
        name: id,
        input: ['text', 'image'],
        reasoningEfforts: { off: null, low: 'low', medium: 'medium', high: 'high' },
      }
      // Claude و Kimi نقش developer را رد می‌کنند ⇒ system بفرست.
      if (modelNeedsSystemRole(id)) {
        model.compat = { supportsDeveloperRole: false }
      }
      return model
    }),
  }
}

async function setProviderEnabled(ctx, providerId, enabled) {
  const backupFile = disabledFile(providerId)
  const editor = ctx?.get?.('configEditor')
  if (!editor) return false
  const entry = editor.entries().find(row => row.options.id === 'llm-pi-ai')
  if (!entry) return false

  // فهرست واقعی مدل‌ها را **قبل** از ویرایش بگیر (کالبک editor.edit سنکرون است).
  let discovered = []
  if (enabled && providerId === 'gapcode') {
    const key = readApiKey()
    if (key) {
      try {
        discovered = await verifyAndFetchModels(key)
      } catch (err) {
        console.warn(`dsh-gapcode: مدل‌ها از API گرفته نشد (${err.message})`)
      }
    }
  }

  await editor.edit(entry, current => {
    const providers = { ...(current?.providers || {}) }
    if (!enabled) {
      if (providers[providerId]) {
        fs.writeFileSync(backupFile, JSON.stringify(providers[providerId], null, 2), 'utf8')
        delete providers[providerId]
      }
    } else if (!providers[providerId]) {
      // اول از پشتیبان برگردان؛ اگر نبود، با فهرست واقعی بساز.
      if (fs.existsSync(backupFile)) {
        providers[providerId] = JSON.parse(fs.readFileSync(backupFile, 'utf8'))
      } else if (providerId === 'gapcode') {
        providers[providerId] = defaultGapcodeProvider(discovered)
      }
    }
    return { ...current, providers }
  })
  return true
}

function saveDefaultModel(provider, model) {
  const files = [ROOT_PATCH_FILE, PATCH_FILE]
  let ok = false
  for (const f of files) {
    try {
      if (fs.existsSync(f)) {
        let content = fs.readFileSync(f, 'utf8')
        content = content.replace(
          /(- id: agent-default-model\s*\n\s*config:\s*\n\s*provider:\s*)\S+(\s*\n\s*model:\s*)\S+/g,
          `$1${provider}$2${model}`
        )
        fs.writeFileSync(f, content, 'utf8')
        ok = true
      }
    } catch (e) {
      console.error('dsh-gapcode: Failed to update patch file:', f, e)
    }
  }
  return ok
}

async function fetchBridgeStatus() {
  try {
    const res = await fetch(`${BRIDGE_API_BASE}/status`, { signal: AbortSignal.timeout(3000) })
    if (res.ok) return await res.json()
  } catch (e) {}
  return { authenticated: false }
}

async function verifyAndFetchModels(apiKey) {
  const resp = await fetch(`${GAPCODE_API_BASE}/models`, {
    headers: { 'Authorization': `Bearer ${apiKey}` },
    signal: AbortSignal.timeout(8000)
  })
  if (!resp.ok) {
    throw new Error(`خطای احراز هویت از GapCode (کد وضعیت ${resp.status})`)
  }
  const data = await resp.json()
  const rawList = data.data || []
  return rawList.map(m => m.id)
}

function organizeModels(modelIds) {
  const featuredCode = [
    'gpt-6.1-sol',
    'gpt-6-astra',
    'gpt-6.2-sol',
    'claude-sonnet-5-5',
    'claude-opus-5-5',
    'deepseek-v4.1-flash',
    'deepseek-reasoner',
    'gemini-4-carbon',
    'gemini-4-argon',
    'gpt-5.3-codex',
    'qwen3-coder',
    'gpt-6-luna',
    'gpt-5.6-sol',
    'claude-sonnet-5',
    'deepseek-chat',
    'gemini-3.8-flash'
  ]
  
  const presentFeatured = featuredCode.filter(id => modelIds.includes(id))

  return {
    featured: presentFeatured,
    all: modelIds,
    total: modelIds.length
  }
}

// ══════════════════════════════════════════════════════════════════════════
// شناسایی CLI
// ══════════════════════════════════════════════════════════════════════════
// کاربر می‌خواهد پلاگین خودش بفهمد CLI نصب است یا نه و کجاست، و اگر نبود
// دستور نصب را نشان دهد. **اجرای خودکار نصب عمداً انجام نمی‌شود**: نصب یک
// باینری از سازندهٔ ثالث از داخل یک پلاگین، ریسک زنجیرهٔ تأمین است و بی‌صدا
// نباید انجام شود. کاربر خودش دستور را می‌زند یا مسیر را می‌دهد.
const CLI_SPEC = {
  id: 'gapcode',
  label: 'GapCode CLI',
  executable: 'gapcode',
  homeEnv: 'GAPCODE_HOME',
  docs: 'https://gapgpt.ir',
  /** مسیرهای رایج نصب، به‌تفکیک سیستم‌عامل. */
  commonDirs() {
    const home = os.homedir()
    const out = []
    if (process.platform === 'win32') {
      const local = process.env.LOCALAPPDATA
      const roaming = process.env.APPDATA
      if (local) out.push(path.join(local, 'gapcode', 'bin'))
      if (roaming) out.push(path.join(roaming, 'gapcode', 'bin'))
      out.push(path.join(home, 'gapcode', 'bin'))
    } else {
      out.push(path.join(home, '.gapcode', 'bin'))
      out.push(path.join(home, 'gapcode', 'bin'))
      out.push(path.join(home, '.local', 'bin'))
      out.push('/usr/local/bin')
      out.push('/opt/gapcode/bin')
    }
    return out.filter(Boolean)
  },
  /** دستور نصب پیشنهادی برای نمایش (اجرا نمی‌شود). */
  /** نسخهٔ فارسی همان راهنما — پنل فارسی است. */
  installHintFa() {
    if (process.platform === 'win32') {
      return 'GapCode به‌صورت بیلد standalone منتشر می‌شود، نه پکیج npm. آن را از سرویس‌دهنده بگیر، سپس پوشهٔ bin آن را به PATH اضافه کن یا GAPCODE_HOME را روی ریشهٔ نصب بگذار.'
    }
    return 'GapCode به‌صورت بیلد standalone منتشر می‌شود، نه پکیج npm. نسخهٔ مخصوص سیستم‌عاملت را بگیر، باینری gapcode را روی PATH بگذار (یا GAPCODE_HOME را تنظیم کن) و اجراپذیرش کن: chmod +x gapcode'
  },
  installHint() {
    if (process.platform === 'win32') {
      return 'GapCode ships as a standalone build, not an npm package. Download it from the provider, then either add its bin folder to PATH or set GAPCODE_HOME to the install root.'
    }
    return 'GapCode ships as a standalone build, not an npm package. Download it for your platform, put the gapcode binary on PATH (or set GAPCODE_HOME), and make it executable with: chmod +x gapcode'
  },
}

const CLI_STATE_FILE = () => path.join(PLUGIN_DATA_DIR, 'cli.json')

function readCliOverride() {
  try {
    const data = JSON.parse(fs.readFileSync(CLI_STATE_FILE(), 'utf8'))
    return typeof data?.path === 'string' && data.path ? data.path : null
  } catch {
    return null
  }
}

function writeCliOverride(filePath) {
  try {
    fs.mkdirSync(PLUGIN_DATA_DIR, { recursive: true })
    fs.writeFileSync(CLI_STATE_FILE(), JSON.stringify({ path: filePath, savedAt: new Date().toISOString() }, null, 2), 'utf8')
    return true
  } catch {
    return false
  }
}

/** آیا این مسیر یک فایل اجراپذیر است؟ (روی ویندوز فقط وجود فایل کافی است) */
function isExecutableFile(candidate) {
  try {
    const st = fs.statSync(candidate)
    if (!st.isFile()) return false
    if (process.platform !== 'win32') fs.accessSync(candidate, fs.constants.X_OK)
    return true
  } catch {
    return false
  }
}

/** گشتن یک نام اجراپذیر در PATH — بدون صدا زدن شل. */
function findOnPath(name) {
  const exts = process.platform === 'win32'
    ? (process.env.PATHEXT || '.EXE;.CMD;.BAT;.COM').split(';').filter(Boolean)
    : ['']
  const dirs = (process.env.PATH || '').split(path.delimiter).filter(Boolean)
  for (const dir of dirs) {
    for (const ext of exts) {
      const candidate = path.join(dir, name + ext.toLowerCase())
      if (isExecutableFile(candidate)) return candidate
    }
  }
  return null
}

/** همهٔ مسیرهایی که برای این CLI بررسی می‌کنیم، به‌ترتیب اولویت. */
function cliCandidates() {
  const list = []
  const override = readCliOverride()
  if (override) list.push({ path: override, source: 'user' })
  if (process.env[CLI_SPEC.homeEnv]) {
    list.push({ path: path.join(process.env[CLI_SPEC.homeEnv], 'bin', CLI_SPEC.executable), source: 'env' })
  }
  const onPath = findOnPath(CLI_SPEC.executable)
  if (onPath) list.push({ path: onPath, source: 'path' })
  for (const dir of CLI_SPEC.commonDirs()) {
    list.push({ path: path.join(dir, CLI_SPEC.executable), source: 'common' })
  }
  return list
}

/** نسخه را با `--version` می‌خواند؛ اگر نشد null. هرگز خطا پرت نمی‌کند. */
function probeCliVersion(filePath) {
  return new Promise(resolve => {
    // روی ویندوز یک shim مثل `.cmd` بدون شل اجرا نمی‌شود. مسیر را خودمان
    // کوتیشن می‌گذاریم و فقط وقتی شل لازم است روشن می‌کنیم.
    const needsShell = process.platform === 'win32' && /\.(cmd|bat)$/i.test(filePath)
    if (needsShell && /["\r\n]/.test(filePath)) return resolve(null)
    const command = needsShell ? `"${filePath}"` : filePath
    let child
    try {
      child = spawn(command, ['--version'], {
        shell: needsShell,
        windowsHide: true,
        timeout: 8000,
        stdio: ['ignore', 'pipe', 'pipe'],
      })
    } catch {
      return resolve(null)
    }
    let out = ''
    const done = value => {
      try { child.kill() } catch { /* already gone */ }
      resolve(value)
    }
    child.stdout?.on('data', chunk => { out += chunk })
    child.stderr?.on('data', chunk => { out += chunk })
    child.on('error', () => done(null))
    child.on('close', () => {
      const match = out.match(/\d+\.\d+(?:\.\d+)?(?:-[\w.]+)?/)
      done(match ? match[0] : (out.trim().split('\n')[0]?.slice(0, 60) || null))
    })
  })
}

async function cliStatus() {
  const candidates = cliCandidates()
  for (const candidate of candidates) {
    if (!isExecutableFile(candidate.path)) continue
    return {
      id: CLI_SPEC.id,
      label: CLI_SPEC.label,
      found: true,
      path: candidate.path,
      source: candidate.source,
      version: await probeCliVersion(candidate.path),
      installHint: CLI_SPEC.installHint(),
      installHintFa: CLI_SPEC.installHintFa(),
      docs: CLI_SPEC.docs,
      platform: process.platform,
      checked: candidates.length,
    }
  }
  return {
    id: CLI_SPEC.id,
    label: CLI_SPEC.label,
    found: false,
    path: null,
    source: null,
    version: null,
    installHint: CLI_SPEC.installHint(),
    docs: CLI_SPEC.docs,
    platform: process.platform,
    checked: candidates.length,
    searched: candidates.map(c => c.path),
  }
}

/** ثبت مسیر دستی کاربر. فقط مسیرهای اجراپذیر پذیرفته می‌شوند. */
async function setCliPath(rawPath) {
  const value = typeof rawPath === 'string' ? rawPath.trim() : ''
  if (!value) return { ok: false, error: 'مسیر خالی است' }
  if (/["\r\n]/.test(value)) return { ok: false, error: 'مسیر شامل کاراکتر غیرمجاز است' }
  if (!path.isAbsolute(value)) return { ok: false, error: 'مسیر باید مطلق باشد' }
  if (!isExecutableFile(value)) return { ok: false, error: `فایل اجراپذیر پیدا نشد: ${value}` }
  if (!writeCliOverride(value)) return { ok: false, error: 'ذخیرهٔ مسیر ممکن نشد' }
  return { ok: true, ...(await cliStatus()) }
}

async function handleRequest(req, res, subpath, ctx) {
  const method = req.method
  const headers = { 'content-type': 'application/json; charset=utf-8' }

  const sendJson = (status, payload) => {
    res.writeHead(status, headers)
    res.end(JSON.stringify(payload))
  }

  const readBody = async () => {
    const chunks = []
    for await (const chunk of req) chunks.push(chunk)
    const raw = Buffer.concat(chunks).toString('utf8')
    try { return JSON.parse(raw) } catch { return {} }
  }

  // 0) شناسایی CLI — وضعیت نصب و مسیر
  if (subpath === '/cli' && method === 'GET') {
    return sendJson(200, await cliStatus())
  }
  if (subpath === '/cli' && method === 'POST') {
    const body = await readBody()
    const result = await setCliPath(body?.path)
    return sendJson(result.ok ? 200 : 400, result)
  }

  // 1) وضعیت فعلی
  if (subpath === '/status' && method === 'GET') {
    const apiKey = readApiKey()
    const currentDef = readCurrentDefaultModel()
    const enabled = isProviderEnabled(ctx, 'gapcode')

    if (!apiKey) {
      return sendJson(200, {
        authenticated: false,
        enabled,
        authMode: 'none',
        apiBase: GAPCODE_API_BASE,
        defaultModel: currentDef.model,
        defaultProvider: currentDef.provider
      })
    }

    const bridgeStatus = await fetchBridgeStatus()
    const authMode = bridgeStatus.auth_mode || (apiKey.startsWith('eyJ') || apiKey.length > 80 ? 'oauth' : 'apikey')
    const keyToUse = apiKey

    try {
      const models = await verifyAndFetchModels(keyToUse)
      const categorized = organizeModels(models)
      return sendJson(200, {
        authenticated: true,
        enabled,
        authMode,
        keyMask: authMode === 'oauth' ? 'حساب اشتراکی GapGPT' : maskKey(keyToUse),
        apiBase: GAPCODE_API_BASE,
        defaultModel: currentDef.model,
        defaultProvider: currentDef.provider,
        models: categorized
      })
    } catch (err) {
      return sendJson(200, {
        authenticated: false,
        enabled,
        authMode,
        keyMask: maskKey(keyToUse),
        apiBase: GAPCODE_API_BASE,
        error: err.message,
        defaultModel: currentDef.model,
        defaultProvider: currentDef.provider
      })
    }
  }

  // فعال یا غیرفعال کردن نمایش در منوی مدل‌های چت
  if (subpath === '/toggle' && method === 'POST') {
    const body = await readBody()
    const nextEnabled = Boolean(body.enabled)
    const ok = await setProviderEnabled(ctx, 'gapcode', nextEnabled)
    return sendJson(200, {
      ok,
      enabled: isProviderEnabled(ctx, 'gapcode'),
      message: nextEnabled
        ? 'مدل‌های GapCode به‌صورت زنده فعال شدند و در لیست انتخابگر چت آماده هستند.'
        : 'مدل‌های GapCode غیرفعال شدند و از لیست انتخابگر چت حذف گردیدند.'
    })
  }

  // 2) شروع ورود با اشتراک ماهانه (OAuth CLI)
  if (subpath === '/oauth/start' && method === 'POST') {
    try {
      const resp = await fetch(`${BRIDGE_API_BASE}/login/start`, {
        method: 'POST',
        signal: AbortSignal.timeout(10000)
      })
      const data = await resp.json()
      return sendJson(resp.status, data)
    } catch (err) {
      return sendJson(500, { ok: false, error: 'خطا در ارتباط با بریج گپ‌کد: ' + err.message })
    }
  }

  // 3) تایید کد بازگشتی ریدایرکت OAuth
  if (subpath === '/oauth/submit' && method === 'POST') {
    const body = await readBody()
    try {
      const resp = await fetch(`${BRIDGE_API_BASE}/login/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(15000)
      })
      const data = await resp.json()
      if (data.ok) {
        const bridgeStatus = await fetchBridgeStatus()
        const newKey = bridgeStatus.access_token || bridgeStatus.api_key || readApiKey()
        if (newKey) saveApiKey(newKey)
      }
      return sendJson(resp.status, data)
    } catch (err) {
      return sendJson(500, { ok: false, error: 'خطا در ارسال کد احراز هویت: ' + err.message })
    }
  }

  // 4) لاگین / ذخیره کلید دستی
  if (subpath === '/login' && method === 'POST') {
    const body = await readBody()
    const apiKey = (body.apiKey || '').trim()
    if (!apiKey) {
      return sendJson(400, { ok: false, error: 'لطفاً کلید API یا توکن را وارد کنید.' })
    }

    try {
      const models = await verifyAndFetchModels(apiKey)
      saveApiKey(apiKey)
      const categorized = organizeModels(models)
      const currentDef = readCurrentDefaultModel()

      return sendJson(200, {
        ok: true,
        message: 'اتصال به GapCode با موفقیت برقرار شد!',
        keyMask: maskKey(apiKey),
        defaultModel: currentDef.model,
        defaultProvider: currentDef.provider,
        models: categorized
      })
    } catch (err) {
      return sendJson(400, { ok: false, error: err.message })
    }
  }

  // 5) خروج / قطع اتصال
  if (subpath === '/logout' && method === 'POST') {
    saveApiKey('')
    try {
      await fetch(`${BRIDGE_API_BASE}/logout`, { method: 'POST', signal: AbortSignal.timeout(3000) })
    } catch (e) {}
    return sendJson(200, { ok: true, message: 'اتصال GapCode قطع شد.' })
  }

  // 6) دریافت فهرست کامل مدل‌ها
  if (subpath === '/models' && method === 'GET') {
    const apiKey = readApiKey()
    if (!apiKey) return sendJson(401, { ok: false, error: 'نیاز به احراز هویت' })
    try {
      const models = await verifyAndFetchModels(apiKey)
      return sendJson(200, { ok: true, ...organizeModels(models) })
    } catch (err) {
      return sendJson(500, { ok: false, error: err.message })
    }
  }

  // 7) انتخاب مدل پیش‌فرض برای چت
  if (subpath === '/select-model' && method === 'POST') {
    const body = await readBody()
    const model = (body.model || '').trim()
    if (!model) return sendJson(400, { ok: false, error: 'مدل مشخص نشده است.' })

    const ok = saveDefaultModel('gapcode', model)
    return sendJson(200, {
      ok: true,
      model,
      message: ok 
        ? `مدل پیش‌فرض با موفقیت روی ${model} از پرووایدر GapCode تنظیم شد.` 
        : `مدل انتخاب شد اما برای اعمال دائمی نیاز به ری‌استارت سرویس است.`
    })
  }

  // 8) تست پرامپت تستی
  if (subpath === '/test' && method === 'POST') {
    const body = await readBody()
    const model = (body.model || 'gpt-6.1-sol').trim()
    const prompt = (body.prompt || 'سلام! پاسخ کوتاه بده: گپ‌کد فعال است.').trim()
    const apiKey = readApiKey()
    if (!apiKey) return sendJson(401, { ok: false, error: 'ابتدا به حساب متصل شوید.' })

    try {
      const resp = await fetch(`${GAPCODE_API_BASE}/chat/completions`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model,
          messages: [{ role: 'user', content: prompt }],
          max_tokens: 150
        }),
        signal: AbortSignal.timeout(15000)
      })
      const data = await resp.json()
      if (!resp.ok) {
        return sendJson(resp.status, { ok: false, error: data.error?.message || 'خطا در اجرای تست' })
      }
      const reply = data.choices?.[0]?.message?.content || data.choices?.[0]?.message?.reasoning_content || 'پاسخ دریافت شد.'
      return sendJson(200, { ok: true, model, reply })
    } catch (err) {
      return sendJson(500, { ok: false, error: err.message })
    }
  }

  sendJson(404, { ok: false, error: 'مسیر نامعتبر است.' })
}

export function apply(ctx) {
  ctx.inject(['webServer'], routeCtx => {
    routeCtx.effect(
      () => routeCtx.webServer.register({
        kind: 'prefix',
        path: ROUTE,
        handler: (req, res) => {
          const url = new URL(req.url, 'http://localhost')
          const subpath = url.pathname.replace(ROUTE, '') || '/'
          return handleRequest(req, res, subpath, ctx)
        }
      })
    )
  })
}
