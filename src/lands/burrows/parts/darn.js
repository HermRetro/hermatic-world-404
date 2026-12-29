// The same darn in the wool on the shelf and the empty bed beyond it.
export function darn(b,x,y,dir) {
  b.d('#6d3945',x-5,y-3,11,6)
  for(let n=-4;n<5;n+=4){
    b.d('#ffcc87',x+n,y-2,2,4)
    b.d('#fff3bb',x+n,y-2,1,2)
  }
  for(let n=0;n<14;n++){
    const v=y+Math.round(2*Math.sin(n*0.38))+(n>10?1:0)
    b.d('#9e4b40',x+dir*(5+n),v,1,2)
    b.d('#ffad7c',x+dir*(5+n),v,1,1)
  }
}
