const key = 'labsafe.workspace.preferences'
let current

function read() {
  if (!current) {
    const saved = wx.getStorageSync(key) || {}
    current = {
      layout: saved.layout === 'quick' ? 'quick' : 'guided',
      engine: ['real', 'demo'].includes(saved.engine) ? saved.engine : 'auto',
      seenHint: saved.seenHint === true
    }
  }
  return { ...current }
}

function save(patch) {
  const preferences = { ...read(), ...patch }
  wx.setStorageSync(key, preferences)
  current = preferences
  return { ...current }
}

module.exports = { read, save }
