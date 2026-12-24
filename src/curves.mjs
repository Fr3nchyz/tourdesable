export const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)}
// Rises from a to b, then falls back from b to c.
export const hump=(s,a,b,c)=>smooth((s-a)/(b-a))-smooth((s-b)/(c-b))
