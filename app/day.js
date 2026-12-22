// Which verse belongs to a date. The same rule is copied into widget/stillwater.js; test/day.test.mjs checks they agree.
export function dayVerse(D,now){const y=now.getFullYear(),m=now.getMonth()+1,d=now.getDate(),T=(a,b)=>Date.UTC(y,a-1,b)/864e5,t=T(m,d),
  a=y%19,b=Math.floor(y/100),c=y%100,h=(19*a+b-Math.floor(b/4)-Math.floor((b-Math.floor((b+8)/25)+1)/3)+15)%30,l=(32+2*(b%4)+2*Math.floor(c/4)-h-c%4)%7,q=h+l-7*Math.floor((a+11*h+22*l)/451)+114,
  nth=(mo,w,n)=>{const f=new Date(Date.UTC(y,mo-1,1)).getUTCDay();return T(mo,1+(w-f+7)%7+7*(n-1))},two=n=>String(n).padStart(2,'0'),S=D.special;
  return S['E'+(t-T(Math.floor(q/31),q%31+1))]||(t===nth(5,0,2)&&S.MO)||(t===nth(6,0,3)&&S.FA)||(t===nth(11,4,4)&&S.TH)||S[two(m)+'-'+two(d)]||D.days[(t-T(1,1)+y*97)%D.days.length]}
