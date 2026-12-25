/*
 * 课程数据：学段 → 知识点实验。
 * 实验组件在 components/experiments 内按 ExperimentKey 注册，
 * status='soon' 的知识点先占位，保证信息架构一次搭全。
 * quiz 为多题小测（基础 → 变式 → 挑战），每题带稳定 id 供错题本关联。
 */

export type GradeId = 'pri' | 'mid' | 'hi'
export type ExperimentKey = 'function' | 'numberline' | 'hyperbola' | 'rotate' | 'unitcircle'

export interface Quiz {
  id: string
  prompt: string
  options: string[]
  answer: number
  explain: string
}

export interface LessonStep {
  title: string
  body: string
}

export interface Lesson {
  id: string
  grade: GradeId
  title: string
  tagline: string
  glyph: string
  difficulty: 1 | 2 | 3
  status: 'ready' | 'soon'
  experiment?: ExperimentKey
  hook: string
  steps?: LessonStep[]
  quizzes?: Quiz[]
}

export const GRADES: { id: GradeId; label: string; note: string }[] = [
  { id: 'pri', label: '小学', note: '数感与图形' },
  { id: 'mid', label: '初中', note: '代数与几何' },
  { id: 'hi', label: '高中', note: '函数与变换' },
]

export const LESSONS: Lesson[] = [
  // ---------- 小学 ----------
  {
    id: 'number-detective',
    grade: 'pri',
    title: '数轴小侦探',
    tagline: '在一条直线上找到隐藏的数',
    glyph: '🔍',
    difficulty: 1,
    status: 'ready',
    experiment: 'numberline',
    hook: '数字也能住在线上？拖动滑块小红点，把它停在侦探任务指定的位置。',
    steps: [
      { title: '数轴三要素', body: '原点、正方向、单位长度。缺一个，线上的点就说不清自己是谁。' },
      { title: '负数在哪里', body: '原点左边全是负数。−2.5 在 −2 和 −3 的正中间，离原点 2.5 个单位。' },
    ],
    quizzes: [
      {
        id: 'number-detective:q1',
        prompt: '数轴上到原点距离等于 2.5 的点有几个？',
        options: ['0 个', '1 个', '2 个', '无数个'],
        answer: 2,
        explain: '左边一个 −2.5、右边一个 +2.5，距离（绝对值）相同，位置不同。',
      },
      {
        id: 'number-detective:q2',
        prompt: '把红点从 −1 向右拖 3 个单位，它停在哪个数上？',
        options: ['−4', '2', '−2', '3'],
        answer: 1,
        explain: '向右是正方向：−1 + 3 = 2。数轴上"右加左减"永远成立。',
      },
      {
        id: 'number-detective:q3',
        prompt: '数轴上 −3 与 2 之间（含两端）共有几个整数点？',
        options: ['4 个', '5 个', '6 个', '无数个'],
        answer: 2,
        explain: '逐个点名：−3、−2、−1、0、1、2，共 6 个。算式：2 − (−3) + 1 = 6，两端都要算进。',
      },
    ],
  },
  {
    id: 'shape-mirror',
    grade: 'pri',
    title: '图形魔镜',
    tagline: '对称轴两边到底像不像',
    glyph: '🪞',
    difficulty: 1,
    status: 'soon',
    hook: '把一面镜子放在图形旁边，看看哪些图案经得起镜像考验。',
  },
  {
    id: 'fraction-cake',
    grade: 'pri',
    title: '分数切蛋糕',
    tagline: '1/2 和 2/4 为什么一样大',
    glyph: '🍰',
    difficulty: 2,
    status: 'soon',
    hook: '同一块蛋糕，横着切和竖着切，分到的量变不变？',
  },
  // ---------- 初中 ----------
  {
    id: 'rational-line',
    grade: 'mid',
    title: '有理数与数轴',
    tagline: '每个有理数都占线上一个坑',
    glyph: '📏',
    difficulty: 1,
    status: 'ready',
    experiment: 'numberline',
    hook: '把 −3、1.5、−1/2 逐个拖到数轴上，绝对值就是它到原点的那根绳子。',
    steps: [
      { title: '数无形时少直觉', body: '有理数的大小比较一旦画到数轴上，右边的数总比左边的大，一目了然。' },
      { title: '绝对值是距离', body: '|−2.5| = 2.5：绝对值只问离原点多远，不问朝哪个方向。' },
      { title: '相反数成对出现', body: '关于原点对称的两个点互为相反数，它们的和为 0。' },
    ],
    quizzes: [
      {
        id: 'rational-line:q1',
        prompt: '|−2.5| + |3| 等于多少？',
        options: ['0.5', '5.5', '−0.5', '−5.5'],
        answer: 1,
        explain: '先取绝对值再相加：2.5 + 3 = 5.5。绝对值把方向信息抹掉，只留距离。',
      },
      {
        id: 'rational-line:q2',
        prompt: '下列各数中，在数轴上离原点最近的是？',
        options: ['−2', '1.5', '−0.5', '3'],
        answer: 2,
        explain: '比较绝对值：2、1.5、0.5、3。|−0.5| = 0.5 最小，所以 −0.5 离原点最近。',
      },
      {
        id: 'rational-line:q3',
        prompt: 'a = −4，b = −1，则 a 与 b 的大小关系及数轴上的位置是？',
        options: ['a > b，a 在 b 右边', 'a < b，a 在 b 左边', 'a = b', '无法比较'],
        answer: 1,
        explain: '两个负数比大小，绝对值反而大的更小：−4 < −1。数轴上 a 在 b 左边——右边的数总比左边的大。',
      },
    ],
  },
  {
    id: 'parabola-lab',
    grade: 'mid',
    title: '二次函数实验台',
    tagline: '亲手拨动 a、b、c，看抛物线起舞',
    glyph: '🎯',
    difficulty: 3,
    status: 'ready',
    experiment: 'function',
    hook: '别只是记住顶点公式，去亲手拨动 a——开口忽大忽小，顶点随之滑行。',
    steps: [
      { title: 'a 管开口', body: '|a| 越大抛物线越瘦、开口越窄；a < 0 时整个翻到 x 轴下方。' },
      { title: 'c 是 y 轴截距', body: 'x = 0 时 y = c，所以曲线永远路过点 (0, c)，上下平移全由它决定。' },
      { title: '顶点公式', body: '对称轴 x = −b/(2a)，代回去得顶点纵坐标 (4ac − b²)/(4a)。' },
      { title: '判别式 Δ', body: 'Δ = b² − 4ac：正数两个交点、零一个切点、负数与 x 轴老死不相往来。' },
    ],
    quizzes: [
      {
        id: 'parabola-lab:q1',
        prompt: '抛物线 y = x² − 4x + 3 的顶点坐标是？',
        options: ['(2, −1)', '(−2, −1)', '(2, 1)', '(0, 3)'],
        answer: 0,
        explain: '对称轴 x = −(−4)/(2×1) = 2，代入得 y = 4 − 8 + 3 = −1，顶点 (2, −1)。',
      },
      {
        id: 'parabola-lab:q2',
        prompt: '把 y = x² 的 a 从 1 拨到 −2，图像发生什么变化？',
        options: ['只变宽，方向不变', '开口向下且变瘦', '开口向下且变胖', '整体下移 2 格'],
        answer: 1,
        explain: 'a 为负 → 开口向下；|a| 从 1 变 2 → 曲线变瘦（开口变窄）。两个效果同时发生。',
      },
      {
        id: 'parabola-lab:q3',
        prompt: 'y = x² + 2x + m 与 x 轴恰有一个交点，m 等于？',
        options: ['0', '1', '2', '−1'],
        answer: 1,
        explain: '一个交点即 Δ = 0：2² − 4×1×m = 0，解得 m = 1。此时抛物线恰好切 x 轴于顶点。',
      },
    ],
  },
  {
    id: 'inverse-hyperbola',
    grade: 'mid',
    title: '反比例函数',
    tagline: 'xy = k 的双曲线分身',
    glyph: '🪃',
    difficulty: 2,
    status: 'ready',
    experiment: 'hyperbola',
    hook: '速度一定时，时间和路程这对冤家如何此消彼长？拖住曲线上的点，看矩形面积始终不变。',
    steps: [
      { title: '双曲线两支', body: 'k > 0 时图像躲在第一、三象限；k < 0 时换到第二、四象限，永远不碰坐标轴。' },
      { title: '矩形面积守恒', body: '曲线上任取一点，向两轴作垂线，围出的矩形面积恒等于 |k|——这就是 xy = k 的几何签名。' },
      { title: '越来越贴但不相交', body: 'x 越大 y 越小，曲线无限贴近坐标轴却永不相交，这种线叫渐近线。' },
    ],
    quizzes: [
      {
        id: 'inverse-hyperbola:q1',
        prompt: '反比例函数 y = 6/x 的图像位于哪两个象限？',
        options: ['第一、二象限', '第一、三象限', '第二、四象限', '第三、四象限'],
        answer: 1,
        explain: 'k = 6 > 0：x、y 同号，点只能落在第一、三象限。k < 0 时才去第二、四象限。',
      },
      {
        id: 'inverse-hyperbola:q2',
        prompt: '点 (2, m) 在 y = 8/x 上，m 等于？',
        options: ['2', '4', '8', '16'],
        answer: 1,
        explain: '代入：m = 8/2 = 4。也可以记"横纵坐标乘积 = k"：2 × 4 = 8。',
      },
      {
        id: 'inverse-hyperbola:q3',
        prompt: '曲线上任意一点向两轴作垂线，矩形面积等于？',
        options: ['k', '|k|', 'k²', '随点的位置变化'],
        answer: 1,
        explain: '面积 = |x|·|y| = |xy| = |k|，与点选在哪一支、哪个位置都无关——这正是反比例函数的定义性质。',
      },
    ],
  },
  {
    id: 'rotation-geometry',
    grade: 'mid',
    title: '旋转与全等',
    tagline: '图形绕点转起来才发现全等',
    glyph: '🌀',
    difficulty: 2,
    status: 'ready',
    experiment: 'rotate',
    hook: '把三角形绕顶点旋转 90°，寻找藏在旋转后的对应边——形状没变，只是换了个姿势。',
    steps: [
      { title: '旋转三要素', body: '旋转中心、旋转方向、旋转角度。三者定死，每个点的去向就唯一确定。' },
      { title: '距离保持不变', body: '对应点到旋转中心的距离相等，所以旋转后的图形与原图形全等，SSS 直接判定。' },
      { title: '经典 90°', body: '绕原点逆时针转 90°：(x, y) → (−y, x)。转 180° 就是关于原点中心对称。' },
    ],
    quizzes: [
      {
        id: 'rotation-geometry:q1',
        prompt: '点 A(2, 0) 绕原点逆时针旋转 90° 后的坐标是？',
        options: ['(0, 2)', '(0, −2)', '(−2, 0)', '(2, 0)'],
        answer: 0,
        explain: '(x, y) → (−y, x)：(2, 0) → (0, 2)。A 从 x 轴正半轴转到了 y 轴正半轴。',
      },
      {
        id: 'rotation-geometry:q2',
        prompt: '三角形绕某点旋转 60° 后，与原三角形的关系是？',
        options: ['全等', '相似但不全等', '面积变小', '取决于旋转中心'],
        answer: 0,
        explain: '旋转只改位置不改形状大小（三边长度都不变），任何角度的旋转都得到全等图形。',
      },
      {
        id: 'rotation-geometry:q3',
        prompt: '点 P 到旋转中心 O 的距离为 5，旋转后 P 的对应点 P′ 到 O 的距离是？',
        options: ['小于 5', '等于 5', '大于 5', '旋转角未知，无法确定'],
        answer: 1,
        explain: '旋转的定义就是"绕中心转刚性圆周运动"，对应点到中心的距离永远相等，与角度无关。',
      },
    ],
  },
  // ---------- 高中 ----------
  {
    id: 'unit-circle',
    grade: 'hi',
    title: '单位圆与三角函数',
    tagline: 'sin 是影子，cos 是投影',
    glyph: '🎡',
    difficulty: 3,
    status: 'ready',
    experiment: 'unitcircle',
    hook: '让点绕单位圆匀速跑，它的影子就写下了正弦曲线。',
    steps: [
      { title: '定义从边长升级为坐标', body: '锐角三角函数是直角三角形边长比；单位圆把它推广到任意角：终边与单位圆交点 (cos θ, sin θ)。' },
      { title: '符号看象限', body: '第一象限全正，第二象限 sin 正，第三象限 tan 正，第四象限 cos 正——"正余切"口诀的几何根据。' },
      { title: '影子写曲线', body: '把旋转点的纵坐标投影到右侧展开的时间轴上，描出的正是 y = sin x；横坐标投影得到 cos。' },
    ],
    quizzes: [
      {
        id: 'unit-circle:q1',
        prompt: 'sin 150° 等于？',
        options: ['1/2', '−1/2', '√3/2', '−√3/2'],
        answer: 0,
        explain: '150° 在第二象限，sin 为正；参考角 30°，sin 150° = sin 30° = 1/2。',
      },
      {
        id: 'unit-circle:q2',
        prompt: '角 θ 的终边落在第三象限，则下列正确的是？',
        options: ['sin θ > 0, cos θ > 0', 'sin θ < 0, cos θ < 0', 'sin θ > 0, cos θ < 0', 'sin θ < 0, cos θ > 0'],
        answer: 1,
        explain: '第三象限交点 (cos θ, sin θ) 横纵坐标都是负数——两个都负，只有 tan = sin/cos 为正。',
      },
      {
        id: 'unit-circle:q3',
        prompt: 'sin² 40° + cos² 40° 等于？',
        options: ['0', '1', '2', '与角度有关'],
        answer: 1,
        explain: '交点在单位圆上：横纵坐标满足 x² + y² = 1，即 sin²θ + cos²θ = 1 对任意 θ 成立。',
      },
    ],
  },
  {
    id: 'derivative-slope',
    grade: 'hi',
    title: '导数：切线的诞生',
    tagline: '让割线缩到极限变成切线',
    glyph: '📐',
    difficulty: 3,
    status: 'soon',
    hook: '拖动 Δx 滑杆逼近 0，亲眼看着割线一点点躺成切线。',
  },
  {
    id: 'exp-vs-log',
    grade: 'hi',
    title: '指数与对数同桌',
    tagline: '关于 y = x 对称的两种生长',
    glyph: '🌡️',
    difficulty: 2,
    status: 'soon',
    hook: '把 y = 2ˣ 沿对角线翻折，翻出来的正是 log₂x。',
  },
]

export function lessonsOfGrade(grade: GradeId): Lesson[] {
  return LESSONS.filter((l) => l.grade === grade)
}

export function findLesson(id: string): Lesson | undefined {
  return LESSONS.find((l) => l.id === id)
}
