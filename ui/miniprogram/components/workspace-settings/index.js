const preferences = require('../../preferences')

Component({
  properties: {
    open: Boolean
  },
  data: {
    layouts: [
      { id: 'quick', name: '快捷模式', note: '按任务分类，直接打开配置表单。' },
      { id: 'guided', name: '引导模式', note: '分步选择任务、配置参数并核对后运行。' }
    ],
    engines: [
      { id: 'auto', name: '自动选择', note: '优先连接本机，离线时使用演示数据。' },
      { id: 'demo', name: '离线演示', note: '使用内置数据回放历史结果。' },
      { id: 'real', name: '本机引擎', note: '连接当前电脑上的 Python 服务。' }
    ],
    layout: 'guided', engine: 'auto', checking: false, error: ''
  },
  lifetimes: {
    attached() {
      const { layout, engine } = preferences.read()
      this.setData({ layout, engine })
    },
    detached() { this.engineCheck = null }
  },
  methods: {
    close() {
      this.engineCheck = null
      this.triggerEvent('close')
      if (this.data.checking || this.data.error) this.setData({ checking: false, error: '' })
    },
    ignoreBackdropScroll() {},
    selectLayout(event) {
      const layout = event.currentTarget.dataset.id
      if (layout === this.data.layout) return
      preferences.save({ layout, seenHint: true })
      this.setData({ layout })
    },
    async selectEngine(event) {
      const engine = event.currentTarget.dataset.id
      if (this.data.checking || engine === this.data.engine) return
      if (engine !== 'real') {
        preferences.save({ engine })
        this.setData({ engine, error: '' })
        return
      }
      const check = {}
      this.engineCheck = check
      this.setData({ checking: true, error: '' })
      try {
        const { probe } = require('../../api')
        if (!(await probe())) {
          if (this.engineCheck === check) this.setData({ error: '连接失败。请启动本机 Python 服务后重试。' })
          return
        }
        if (this.engineCheck === check) {
          preferences.save({ engine })
          this.setData({ engine })
        }
      } finally {
        if (this.engineCheck === check) {
          this.engineCheck = null
          this.setData({ checking: false })
        }
      }
    }
  }
})
