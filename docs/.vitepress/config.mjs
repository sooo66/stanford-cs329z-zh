import {defineConfig} from 'vitepress'
const repo = 'https://github.com/sooo66/stanford-cs329z-zh'
const first = '/chapters/lec01-introduction'
export default defineConfig({
  lang:'zh-CN', title:'Stanford-cs329z-zh', base:'/stanford-cs329z-zh/',
  description:'Stanford-cs329z-zh · Stanford CS329Z Engineering AI Agents 非官方中文教程',
  srcExclude:['SUMMARY.md','README.md'],
  markdown:{
    math:true,
    config(md) {
      // Split bilingual titles after anchor generation, leaving chapter sources intact.
      const render = md.renderer.rules.text
      md.renderer.rules.text = (tokens, i, ...args) => {
        const html = render(tokens, i, ...args)
        return html.replace(/^(第 \d+ 讲：[^<]+?)(——[A-Z].*)$/, '$1<span class="translation" lang="en">$2</span>')
      }
    }
  },
  themeConfig:{
    nav:[{text:'课程目录',link:'/'},{text:'第一讲',link:first},{text:'章节源码',link:repo+'/blob/main/docs'+first+'.md'},{text:'课程官网',link:'https://cs329z.stanford.edu/'},{text:'GitHub',link:repo}],
    editLink:{pattern:repo+'/edit/main/docs/:path',text:'在 GitHub 编辑本章'},
    search:{provider:'local',options:{translations:{button:{buttonText:'搜索教材',buttonAriaLabel:'搜索教材'},modal:{noResultsText:'没有匹配内容',resetButtonTitle:'清空',footer:{selectText:'打开',navigateText:'切换',closeText:'关闭'}}}}},
    outline:{level:[2,3],label:'本讲目录'},sidebarMenuLabel:'目录',returnToTopLabel:'回到顶部',darkModeSwitchLabel:'深色模式',
    footer:{message:'Stanford-cs329z-zh · Stanford CS329Z Engineering AI Agents 非官方中文教程 · sooo66 整理',copyright:'课程及课件版权归原作者所有'}
  }
})
