import { defineComponent, h, onBeforeUnmount, onMounted, ref, shallowRef, Transition, watch, watchEffect } from 'vue'
import { useRoute } from 'vue-router'
import { normalizeFramework } from '@/utils/chart-framework'

function mountComponent (mount) {
  return defineComponent({
    props: ['theme'],
    setup (props) {
      const container = ref()
      let demo

      onMounted(() => { demo = mount(container.value, props.theme) })
      watch(() => props.theme, theme => demo?.setTheme(theme))
      onBeforeUnmount(() => demo?.destroy())

      return () => h('div', { ref: container })
    }
  })
}

async function loadComponent (framework, load) {
  if (framework === 'react') {
    const [{ default: Demo }, { mountReactDemo }] = await Promise.all([
      load(),
      import('./mount-react-demo')
    ])
    return mountComponent((container, theme) => mountReactDemo(Demo, container, theme))
  }

  const { default: Demo } = await load()
  return framework === 'native' ? mountComponent(Demo) : Demo
}

export function createDemoEntryPreview (entries) {
  const pending = new Map()
  const loaded = new Map()

  function loadFramework (framework) {
    if (!pending.has(framework)) {
      pending.set(framework, loadComponent(framework, entries[framework]).then(component => {
        loaded.set(framework, component)
        return component
      }).catch(error => {
        pending.delete(framework)
        throw error
      }))
    }

    return pending.get(framework)
  }

  return defineComponent({
    name: 'DemoEntryPreview',
    props: { theme: { type: String, default: 'tvision' } },
    setup (props) {
      const route = useRoute()
      const active = shallowRef(null)

      watchEffect(onCleanup => {
        const framework = normalizeFramework(route.query.framework)
        if (!framework || active.value?.framework === framework) return

        if (loaded.has(framework)) {
          active.value = { framework, component: loaded.get(framework) }
          return
        }

        let current = true
        onCleanup(() => { current = false })
        loadFramework(framework).then(component => {
          if (current) active.value = { framework, component }
        }).catch(error => {
          if (current) console.error('Could not load demo entry', error)
        })
      })

      return () => h('div', { class: 'tvision-demo__container' }, [
        h('div', { class: 'tvision-demo__body' }, [
          h(Transition, { name: 'chart-preview' }, {
            default: () => {
              const entry = active.value
              return entry && h('div', { key: entry.framework, 'data-preview-framework': entry.framework }, [
                h(entry.component, { theme: props.theme })
              ])
            }
          })
        ])
      ])
    }
  })
}
