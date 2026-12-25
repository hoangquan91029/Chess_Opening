// Published pages load advanced data on demand. The offline build embeds the same data.
const web = typeof WEB_ASSETS !== 'undefined' && WEB_ASSETS
let fresh, answers, pairs, queenLessons
if (typeof WEB_BUILD === 'undefined' || !WEB_BUILD) {
 fresh = require('./fresh.json')
 answers = require('./answers.json')
 pairs = require('./pairs.json')
 queenLessons = require('./queen-lessons.json')
}
export {fresh, answers, pairs}
const pending = new Map()
function request(name, install) {
 if (!pending.has(name)) {
  const task = fetch(new URL(web[name], document.baseURI)).then(response => {
   if (!response.ok) throw Error('Không tải được ' + name)
   return response.json()
  }).then(value => { install(value); return value }).catch(error => {
   pending.delete(name)
   throw error
  })
  pending.set(name, task)
 }
 return pending.get(name)
}
export const loadFresh = () => fresh ? Promise.resolve(fresh) : request('fresh', value => { fresh = value })
export const loadPairs = () => pairs ? Promise.resolve(pairs) : request('pairs', value => { pairs = value })
export const forksReady = () => Boolean(fresh && answers)
export function loadForks() {
 return Promise.all([loadFresh(), answers ? answers : request('answers', value => { answers = value })])
}
export {queenLessons}
export const loadQueenLessons = () => queenLessons ? Promise.resolve(queenLessons) : request('queen-lessons', value => { queenLessons = value })
