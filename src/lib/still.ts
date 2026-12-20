export function stillSvg(svg:string){
  return svg.replace(/<(?:animate(?:Transform|Motion)?|set)\b[^>]*\/>/gi,"")
      .replace(/<animate(?:Transform|Motion)?\b[^>]*>[\s\S]*?<\/animate(?:Transform|Motion)?>/gi,"")
      .replace("</svg>","<style>*{animation:none!important}</style></svg>")
}
