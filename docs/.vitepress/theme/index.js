import DefaultTheme from 'vitepress/theme'
import {onMounted, watch, nextTick} from 'vue'
import {useRoute} from 'vitepress'
import mediumZoom from 'medium-zoom'
import './style.css'
export default {
  extends:DefaultTheme,
  setup(){
    const route=useRoute()
    let zoom
    const refresh=async()=>{
      await nextTick()
      zoom?.detach()
      zoom=mediumZoom('.vp-doc img',{background:'var(--vp-c-bg)',margin:12})
    }
    onMounted(refresh)
    watch(()=>route.path,refresh,{flush:'post'})
  }
}
