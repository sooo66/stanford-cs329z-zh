import DefaultTheme from 'vitepress/theme'
import {onMounted, watch, nextTick} from 'vue'
import {useRoute} from 'vitepress'
import mediumZoom from 'medium-zoom'
import './style.css'
export default {
  extends:DefaultTheme,
  setup(){
    const route=useRoute()
    let zoom, observer
    const openImage = event => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault()
        zoom.toggle({target:event.currentTarget})
      }
    }
    const refresh=async()=>{
      await nextTick()
      zoom?.detach()
      observer?.disconnect()
      const panel = document.querySelector(".VPDoc .aside-container")
      if (panel) {
        observer = new MutationObserver(() => {
          const link = panel.querySelector(".outline-link.active")
          panel.querySelector("[aria-current]")?.removeAttribute("aria-current")
          if (!link) return
          link.setAttribute("aria-current", "location")
          const {top, bottom} = link.getBoundingClientRect()
          const start = parseFloat(getComputedStyle(panel).paddingTop)
          if (top < start || bottom > panel.clientHeight)
            panel.scrollTop += top - (panel.clientHeight + start) / 2
        })
        observer.observe(panel, {subtree:true, attributes:true, attributeFilter:["class"]})
      }
      zoom=mediumZoom('.vp-doc img',{background:'var(--vp-c-bg)',margin:12})
      for (const image of zoom.getImages()) {
        image.tabIndex = 0
        image.setAttribute("role", "button")
        image.setAttribute("aria-label", "放大图片 " + image.alt)
        image.addEventListener("keydown", openImage)
      }
    }
    onMounted(refresh)
    watch(()=>route.path,refresh,{flush:'post'})
  }
}
