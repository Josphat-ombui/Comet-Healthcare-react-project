// Pieces that all line drawings share.
export const range = (count) => Array.from({ length: count }, (_, i) => i)
export const round = (n) => Math.round(n * 10) / 10
export const order = (i) => ({ '--i': i })
export const join = (points) => `M${points.map(([x, y]) => `${round(x)} ${round(y)}`).join('L')}`
export const closed = (points) => `${join(points)}Z`
// Six corners of a hexagon with a corner at the top.
export const corners = (x, y, r) => range(6).map((i) => {
  const a = (Math.PI / 3) * i - Math.PI / 2
  return [x + r * Math.cos(a), y + r * Math.sin(a)]
})
/** How far along a line each of its points is, from 0 to 1. */
export const progress = (points) => {
  const sums = [0]
  points.slice(1).forEach(([x, y], i) => sums.push(sums[i] + Math.hypot(x - points[i][0], y - points[i][1])))
  return sums.map((sum) => sum / sums.at(-1))
}

/** One line that draws itself. `i` is its turn. */
export const Line = ({ d, i = 0, className = '', ...rest }) => <path d={d} pathLength="1" className={`art-line ${className}`} style={order(i)} {...rest} />
/** A curve with a bright reading that keeps running along it. */
export const Curve = ({ points }) => (
  <>
    <Line d={join(points)} className="art-long" />
    <path d={join(points)} pathLength="1" className="art-read" />
  </>
)
/** A measured point that lights up as the reading passes. */
export const Mark = ({ x, y, at, r = 4.5, i = 0 }) => (
  <g className="art-pop" style={order(i)}>
    <circle cx={round(x)} cy={round(y)} r={r} className="art-fill" />
    <circle cx={round(x)} cy={round(y)} r={r} className="art-mark" style={{ '--at': round(at * 100) / 100 }} />
  </g>
)
export const Label = ({ x, y, anchor = 'middle', large, children }) => <text x={x} y={y} textAnchor={anchor} className={`art-pop art-label ${large ? 'art-label-large' : ''}`}>{children}</text>
