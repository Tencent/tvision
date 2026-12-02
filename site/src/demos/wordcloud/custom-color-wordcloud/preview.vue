<script>
import { createDemoEntryPreview } from '@/components/framework-preview/demo-entry-preview'

export default createDemoEntryPreview({
  native: () => import('./native.js'),
  react: () => import('./react.jsx'),
  vue: () => import('./vue.vue')
})
</script>
