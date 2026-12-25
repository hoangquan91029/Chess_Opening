import ideas from './ideas.json'
export const extraTip=m=>m?.before&&ideas[m.before.split(' ').slice(0,4).join(' ')+' '+m.san]
