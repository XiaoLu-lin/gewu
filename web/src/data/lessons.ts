/*
 * 课程数据：学段 → 知识点实验。全部 ready，无占位。
 * 实验组件在 components/experiments 内按 ExperimentKey 注册。
 * quizzes 为随堂小测（基础 → 变式 → 挑战），纯本地反馈。
 */

export type GradeId = 'pri' | 'mid' | 'hi'
export type ExperimentKey =
  | 'function'
  | 'numberline'
  | 'hyperbola'
  | 'rotate'
  | 'unitcircle'
  | 'fraction'
  | 'mirror'
  | 'circlearea'
  | 'decimal'
  | 'parallelogram'
  | 'cylcone'
  | 'meeting'
  | 'threeview'
  | 'balance'
  | 'linear'
  | 'pythagorean'
  | 'graphtransform'
  | 'sequence'
  | 'tangent'
  | 'explog'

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
    status: 'ready',
    experiment: 'mirror',
    hook: '拖一拖橙色的三角形，镜子里的紫色影像永远跟着你——量一量，谁也没跑到镜子前面来。',
    steps: [
      { title: '对称轴就是镜子', body: '图形上每个点和它的"镜像点"到镜子的距离一格不差，连线恰好和镜面垂直。' },
      { title: '画对称图找关键点', body: '画三角形的轴对称图形只需做出三个顶点，再顺次连线——不用描满整片点。' },
    ],
    quizzes: [
      {
        id: 'shape-mirror:q1',
        prompt: '点 A(−3, 2) 关于 y 轴对称的点的坐标是？',
        options: ['(3, 2)', '(−3, −2)', '(−3, 2)', '(3, −2)'],
        answer: 0,
        explain: '关于 y 轴对称：横坐标变相反数，纵坐标不动。',
      },
      {
        id: 'shape-mirror:q2',
        prompt: '下列字母中是轴对称图形的是？',
        options: ['F', 'A', 'G', 'R'],
        answer: 1,
        explain: 'A 沿竖直中线对折，左右两半完全重合；F、G、R 都找不到这样一条折线。',
      },
      {
        id: 'shape-mirror:q3',
        prompt: '轴对称图形中，对应点的连线与对称轴的关系是？',
        options: ['互相平行', '被对称轴垂直平分', '只是被平分', '只是垂直'],
        answer: 1,
        explain: '对称轴垂直平分任意一对对应点所连的线段——这是轴对称的性质定理。',
      },
    ],
  },
  {
    id: 'fraction-cake',
    grade: 'pri',
    title: '分数切蛋糕',
    tagline: '1/2 和 2/4 为什么一样大',
    glyph: '🍰',
    difficulty: 2,
    status: 'ready',
    experiment: 'fraction',
    hook: '同一块蛋糕，横着切竖着切，分到的量变不变？拨两条巧克力条，通分这件事马上看得见。',
    steps: [
      { title: '分数单位', body: '1/2 是平均分成 2 份取 1 份。分母决定每份多大：份数越多，每一份越小。' },
      { title: '为什么先通分', body: '1/2 + 1/3 不能得 2/5——两份蛋糕切法不同没法直接数。都换成 1/6 的刻度：3/6 + 2/6 = 5/6。' },
      { title: '约分不改变大小', body: '10/8 和 5/4 是同一块蛋糕：分子分母同除一个数，只是换了刻度名称。' },
    ],
    quizzes: [
      {
        id: 'fraction-cake:q1',
        prompt: '1/2 + 1/3 等于？',
        options: ['2/5', '5/6', '2/3', '1/6'],
        answer: 1,
        explain: '通分到 6：3/6 + 2/6 = 5/6。分子、分母分别相加是经典错误。',
      },
      {
        id: 'fraction-cake:q2',
        prompt: '1/2 和 2/4 的大小关系是？',
        options: ['1/2 大', '2/4 大', '完全相等', '没法比'],
        answer: 2,
        explain: '把 1/2 的两半再各对半切，正好得到 4 份中的 2 份——份数变了，总量没变。',
      },
      {
        id: 'fraction-cake:q3',
        prompt: '3/4 − 1/6 等于？',
        options: ['7/12', '2/2', '5/12', '1/3'],
        answer: 0,
        explain: '公分母 12：9/12 − 2/12 = 7/12。先统一切法，再动分子。',
      },
    ],
  },
  {
    id: 'circle-area',
    grade: 'pri',
    title: '圆面积推导',
    tagline: '把圆切拼成一个长方形',
    glyph: '🥧',
    difficulty: 2,
    status: 'ready',
    experiment: 'circlearea',
    hook: '圆的边是弯的，怎么算大小？切成 64 瓣再拼一拼，它"变"出了长方形。',
    steps: [
      { title: '化曲为直', body: '把圆等分成扇形、尖角相间拼合，拼出的图形越来越像长方形——份数越多，锯齿越平。' },
      { title: '长 πr 宽 r', body: '拼合图形的长是圆周长的一半 πr（上下两条弧各占一半），宽正好是半径 r。' },
      { title: '公式诞生', body: '长方形面积 = 长 × 宽 = πr × r = πr²。阿基米德式的"切拼"，把弯的变成了直的。' },
    ],
    quizzes: [
      {
        id: 'circle-area:q1',
        prompt: '半径 2 的圆，面积是？',
        options: ['4π', '2π', '8π', 'π'],
        answer: 0,
        explain: 'S = πr² = π × 2² = 4π。先平方再乘 π。',
      },
      {
        id: 'circle-area:q2',
        prompt: '圆的半径扩大到 2 倍，面积扩大到？',
        options: ['2 倍', '3 倍', '4 倍', '不变'],
        answer: 2,
        explain: 'S = πr² 里 r 是平方：r → 2r 时面积 = 4πr²。周长只翻 2 倍，面积翻 4 倍。',
      },
      {
        id: 'circle-area:q3',
        prompt: '拼出的近似长方形，它的"长"等于？',
        options: ['r', 'πr', '2πr', 'πr²'],
        answer: 1,
        explain: '上下两条边各是半个圆周：2πr ÷ 2 = πr。',
      },
    ],
  },
  {
    id: 'decimal-point',
    grade: 'pri',
    title: '小数点搬家',
    tagline: '数字不动，点位动',
    glyph: '🚚',
    difficulty: 1,
    status: 'ready',
    experiment: 'decimal',
    hook: '36.0 里的 3、6、0 一个都不用动——只挪那个红点，数就十倍十倍地变。',
    steps: [
      { title: '位值决定大小', body: '同一个"3"，站在十位是 30，站在十分位是 0.3——位置决定价值，小数点只是坐标牌。' },
      { title: '×10 右移一格', body: '36 → 360：位数不够就补 0，数字序列纹丝不动。' },
      { title: '÷10 左移一格', body: '36 → 3.6 → 0.36：最前面补的 0 只是占位，保证"3"掉到十分位上。' },
    ],
    quizzes: [
      {
        id: 'decimal-point:q1',
        prompt: '3.05 × 100 = ？',
        options: ['305', '30.5', '3.0500', '0.305'],
        answer: 0,
        explain: '×100 小数点右移两位：3.05 → 305，位数不够补一个 0。',
      },
      {
        id: 'decimal-point:q2',
        prompt: '把 42 的小数点向左移动三位得到？',
        options: ['0.042', '4.2', '0.42', '42000'],
        answer: 0,
        explain: '左移：4.2 → 0.42 → 0.042，每多移一位前面补一个 0 占位。',
      },
      {
        id: 'decimal-point:q3',
        prompt: '0.9 米等于多少厘米？',
        options: ['9 厘米', '90 厘米', '900 厘米', '0.09 厘米'],
        answer: 1,
        explain: '1 米 = 100 厘米，0.9 × 100 = 90 厘米（也就是 9 分米）。',
      },
    ],
  },
  {
    id: 'parallelogram-cut',
    grade: 'pri',
    title: '平行四边形变身',
    tagline: '剪一刀平移就是长方形',
    glyph: '✂️',
    difficulty: 2,
    status: 'ready',
    experiment: 'parallelogram',
    hook: '沿高剪开、把小三角平移过去——斜歪歪的框架瞬间"变身"长方形，面积公式就是这么来的。',
    steps: [
      { title: '沿高剪', body: '从顶点向底边作高，剪下左边的直角三角形，平移到右侧正好补齐成长方形。' },
      { title: '底×高，不是底×斜边', body: '长方形的长是原底、宽是原高——斜边从头到尾没参与面积，只骗你周长。' },
      { title: '拉动框架', body: '吸管搭的平行四边形越拉越扁：底没变、高变小，面积跟着变小，周长却不变。' },
    ],
    quizzes: [
      {
        id: 'parallelogram-cut:q1',
        prompt: '底 8 厘米、高 3 厘米的平行四边形面积是？',
        options: ['24 平方厘米', '11 平方厘米', '要斜边才知道', '算不出来'],
        answer: 0,
        explain: 'S = 底 × 高 = 8 × 3 = 24，和斜边长度毫无关系。',
      },
      {
        id: 'parallelogram-cut:q2',
        prompt: '把活动框架拉扁一些（高变小），面积会？',
        options: ['变大', '变小', '不变', '无法判断'],
        answer: 1,
        explain: '四条边没动所以周长不变；高变小 → 底×高变小。' },
      {
        id: 'parallelogram-cut:q3',
        prompt: '等底等高的两个平行四边形，一定相等的是？',
        options: ['周长', '面积', '形状', '对角线'],
        answer: 1,
        explain: '面积只认底和高；倾斜程度可以完全不同，周长随之不同。',
      },
    ],
  },
  {
    id: 'cylinder-cone',
    grade: 'pri',
    title: '圆柱与圆锥',
    tagline: '三次倒水倒出来的 1/3',
    glyph: '🥤',
    difficulty: 3,
    status: 'ready',
    experiment: 'cylcone',
    hook: '倒 3 杯刚好装满——圆锥体积公式里那个 ⅓，是用水倒出来的，不是背下来的。',
    steps: [
      { title: '等底等高才作数', body: '"3 杯装满 1 筒"的前提是圆锥和圆柱等底等高；换一个粗筒细筒，三杯可不够。' },
      { title: '两个体积公式', body: 'V柱 = 底面积 × 高 = Sh；V锥 = ⅓Sh。圆柱的一半，需要 1.5 杯才够。' },
      { title: '侧面展开图', body: '圆柱侧面展开是长方形（长=底面周长，宽=高）；圆锥侧面展开是扇形。' },
    ],
    quizzes: [
      {
        id: 'cylinder-cone:q1',
        prompt: '圆柱体积 30 立方厘米，与它等底等高的圆锥体积是？',
        options: ['10', '15', '20', '90'],
        answer: 0,
        explain: '等底等高时 V锥 = ⅓ V柱 = 10 立方厘米。',
      },
      {
        id: 'cylinder-cone:q2',
        prompt: '底面积 6 平方厘米、高 2 厘米的圆锥体积是？',
        options: ['12', '4', '2', '36'],
        answer: 1,
        explain: 'V = ⅓ × 6 × 2 = 4 立方厘米。先乘再除 3，别忘那个 ⅓。',
      },
      {
        id: 'cylinder-cone:q3',
        prompt: '"倒 3 次装满"成立的关键条件是？',
        options: ['杯子材质相同', '圆锥圆柱等底等高', '圆锥必须更高', '圆柱必须更粗'],
        answer: 1,
        explain: '只有等底等高才保证 V锥 = ⅓V柱，这是实验成立的前提。',
      },
    ],
  },
  {
    id: 'meeting-problem',
    grade: 'pri',
    title: '相遇问题',
    tagline: '线段图上两人同时出发',
    glyph: '🤝',
    difficulty: 3,
    status: 'ready',
    experiment: 'meeting',
    hook: '小明从家、小红从图书馆同时出发。先猜几分钟碰面，再按播放——线段图自己说出答案。',
    steps: [
      { title: '相遇三件套', body: '总路程、速度和、相遇时间，知二求一：t = S ÷ (v₁ + v₂)。' },
      { title: '线段图是方程的雏形', body: '画一条线标出两个出发点和相遇点，"两人路程之和 = 总路程"直接写在图上。' },
      { title: '先走的变式', body: '有人早出发，就先把那段路"扣掉"，剩下的路程再按同时相遇处理。' },
    ],
    quizzes: [
      {
        id: 'meeting-problem:q1',
        prompt: '两地相距 600 米，两人分别以 60、40 米/分同时相对而行，几分钟后相遇？',
        options: ['5 分钟', '6 分钟', '10 分钟', '12 分钟'],
        answer: 1,
        explain: '速度和 100 米/分：600 ÷ 100 = 6 分钟。',
      },
      {
        id: 'meeting-problem:q2',
        prompt: '相遇地点偏向哪边？',
        options: ['走得快的一边', '走得慢的一边', '正中间', '看谁先出发'],
        answer: 1,
        explain: '时间相同，速度慢的人走的路程短，相遇点自然挨着"走得慢"的那一方。',
      },
      {
        id: 'meeting-problem:q3',
        prompt: '"每分钟两人之间的距离缩短 100 米"说的是？',
        options: ['快者的速度', '速度和', '平均速度', '路程差'],
        answer: 1,
        explain: '相对而行时每分钟共同"吃掉" (v₁ + v₂) 米，缩短量就是速度和。',
      },
    ],
  },
  {
    id: 'three-view',
    grade: 'pri',
    title: '观察物体三视图',
    tagline: '同一堆积木三种剪影',
    glyph: '🧊',
    difficulty: 2,
    status: 'ready',
    experiment: 'threeview',
    hook: '搭一个方块积木模型：从正面、上面、左面望过去，是三张完全不同的"照片"。',
    steps: [
      { title: '每个方向只有两维', body: '正视图看"左右×上下"，俯视图看"左右×前后"，左视图看"前后×上下"——单张图永远缺一个维度。' },
      { title: '隐藏的方块', body: '把方块挪到别人身后，某些视图完全不变——"三视图还原模型"的坑就在这里。' },
    ],
    quizzes: [
      {
        id: 'three-view:q1',
        prompt: '从上面看是一个 1×1 正方形，从正面看高 3 层，这堆积木至少有几块？',
        options: ['3 块', '4 块', '5 块', '9 块'],
        answer: 0,
        explain: '地上只占一格、摞三层：3 块就够了。',
      },
      {
        id: 'three-view:q2',
        prompt: '能反映"前后位置"关系的是哪个视图？',
        options: ['正视图', '左视图', '俯视图', 'B 和 C 都行'],
        answer: 3,
        explain: '左视图和俯视图都包含前后方向的维度；只有正视图是"压扁"了前后的。',
      },
      {
        id: 'three-view:q3',
        prompt: '往模型上再加 1 块积木，三个视图可以？',
        options: ['必须都变', '至少变一个', '可能一个都不变', '只变俯视图'],
        answer: 2,
        explain: '把新方块正好摆在某个已有方块的正后方/正下方等"被挡住"的位置，三张照片可以一张都不变。',
      },
    ],
  },
  {
    id: 'op-laws',
    grade: 'pri',
    title: '运算律的天平',
    tagline: '怎么拨都永远平的那杆秤',
    glyph: '⚖️',
    difficulty: 1,
    status: 'ready',
    experiment: 'balance',
    hook: 'a、b、c 随便拨，上下两条彩带永远一样长——运算律不是规定，是本来就平。',
    steps: [
      { title: '结合律', body: '(a+b)+c 和 a+(b+c)：先加哪两个不重要，彩带总长一分不差。' },
      { title: '分配律', body: 'a×(b+c)：把 a 组"b+c"排一长条，和 a 段 b 加 a 段 c 分头再拼——同一批色块换了排队方式。' },
      { title: '简便运算的底气', body: '25×44 = 25×(40+4) = 1000+100，口算的每一步都是分配律在打工。' },
    ],
    quizzes: [
      {
        id: 'op-laws:q1',
        prompt: '25 × 44 = 25 × 40 + 25 × 4 运用了？',
        options: ['交换律', '结合律', '分配律', '以上都不对'],
        answer: 2,
        explain: '把 44 拆成 40+4 分别去乘再相加——乘法分配律，口算神器。',
      },
      {
        id: 'op-laws:q2',
        prompt: '下面属于结合律的是？',
        options: ['3+5 = 5+3', '(2+3)+4 = 2+(3+4)', '2×(3+5) = 2×3+2×5', 'a+b = b+a'],
        answer: 1,
        explain: 'A、D 是交换律，C 是分配律；只有 B 换了"先算谁"的分组，是结合律。',
      },
      {
        id: 'op-laws:q3',
        prompt: '计算 102 × 15 最顺路的拆法是？',
        options: ['100×15 + 2', '(100+2)×15 = 1500+30', '102×10 + 5', '101×15 + 1'],
        answer: 1,
        explain: '分配律：102×15 = (100+2)×15 = 1500+30 = 1530。选项 A 少乘了个 15。',
      },
    ],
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
  {
    id: 'linear-function',
    grade: 'mid',
    title: '一次函数图像',
    tagline: 'k 管坡、b 管起点',
    glyph: '📈',
    difficulty: 2,
    status: 'ready',
    experiment: 'linear',
    hook: '拨一拨 k 和 b：直线或上坡或下坡、或绕着 y 轴上那个出发点旋转。',
    steps: [
      { title: 'k 管倾斜', body: 'k > 0 从左到右一路上坡，k < 0 一路下坡；|k| 越大坡越陡——坡度三角形里"竖 k 横 1"。' },
      { title: 'b 是出发点', body: 'x = 0 时 y = b，直线永远路过 (0, b)。改 b 整条线平行上下滑，改 k 则绕着 (0, b) 转。' },
      { title: '与 x 轴的交点', body: '令 y = 0 解出 x = −b/k——方程 kx + b = 0 的根，就是图像与 x 轴交点的横坐标。' },
    ],
    quizzes: [
      {
        id: 'linear-function:q1',
        prompt: 'y = −2x + 4 与 x 轴的交点是？',
        options: ['(2, 0)', '(−2, 0)', '(0, 4)', '(4, 0)'],
        answer: 0,
        explain: '令 y = 0：−2x + 4 = 0 → x = 2。(0, 4) 是与 y 轴的交点，别混淆。',
      },
      {
        id: 'linear-function:q2',
        prompt: '直线过 (0, −3) 且 y 随 x 增大而增大，它可能是？',
        options: ['y = −2x − 3', 'y = 2x − 3', 'y = 2x + 3', 'y = −3x'],
        answer: 1,
        explain: 'b = −3 定出发点，增减性要求 k > 0——只有 2x − 3 两头都对。',
      },
      {
        id: 'linear-function:q3',
        prompt: '保持 b 不变、把 k 从 2 滑到 −2，直线如何运动？',
        options: ['上下平移', '绕点 (0, b) 旋转', '绕原点旋转', '完全不变'],
        answer: 1,
        explain: 'b 不变 → 恒过 (0, b)；斜率换号 → 上坡变下坡，整条线绕那个出发点转。',
      },
    ],
  },
  {
    id: 'pythagorean',
    grade: 'mid',
    title: '勾股定理弦图',
    tagline: '赵爽藏在七巧板里的定理',
    glyph: '🧭',
    difficulty: 3,
    status: 'ready',
    experiment: 'pythagorean',
    hook: '同一个大正方形、同一副四个三角形，换个摆法，中间空出的从斜的 c² 变成正的 a² + b²。',
    steps: [
      { title: '面积恒等式', body: '大正方形 (a+b)² 减去四个一样的直角三角形：剩下的斜放 c² 和挪出的 a² + b² 必然相等。' },
      { title: '定理本体', body: '直角三角形两直角边的平方和等于斜边平方：a² + b² = c²（c 必须是斜边）。' },
      { title: '逆定理也成立', body: '三边满足 a² + b² = c² 的三角形必是直角三角形——判断直角除了量角还有这条代数路。' },
    ],
    quizzes: [
      {
        id: 'pythagorean:q1',
        prompt: '两直角边为 6 和 8，斜边是？',
        options: ['10', '12', '14', '24'],
        answer: 0,
        explain: '√(36 + 64) = √100 = 10。3-4-5 的 2 倍放大，是高频勾股数。',
      },
      {
        id: 'pythagorean:q2',
        prompt: '以下哪组边长能构成直角三角形？',
        options: ['5, 6, 7', '8, 15, 17', '4, 5, 6', '7, 8, 9'],
        answer: 1,
        explain: '8² + 15² = 64 + 225 = 289 = 17²。其余组都不满足平方和关系。',
      },
      {
        id: 'pythagorean:q3',
        prompt: '斜边 13、一条直角边 5，另一条直角边是？',
        options: ['8', '12', '√194', '11'],
        answer: 1,
        explain: '√(169 − 25) = √144 = 12。是"平方差再开方"，不是 13 − 5。',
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
    id: 'graph-transform',
    grade: 'hi',
    title: '函数图象变换',
    tagline: '四个旋钮各管一件事',
    glyph: '🎛️',
    difficulty: 2,
    status: 'ready',
    experiment: 'graphtransform',
    hook: 'a 拉高低、b 压密稀、c 推左右、d 搬上下——拨完这四个滑杆，"图象变换"就有肌肉记忆了。',
    steps: [
      { title: '振幅与周期', body: 'a 是波峰高度（纵向拉伸）；b 挤压横向：周期 T = 2π/b，b 越大波越密。' },
      { title: '左加右减', body: 'x 里 "+c" 图像反而左移——括号内抵消法：要让 bx + c = 0 的点回到原位，曲线就得往左让。' },
      { title: '通法一套走', body: 'y = A·f(B(x+C)) + D 对任何函数都成立：括号内管左右伸缩，括号外管上下伸缩。' },
    ],
    quizzes: [
      {
        id: 'graph-transform:q1',
        prompt: 'y = sin 2x 的最小正周期是？',
        options: ['π', '2π', 'π/2', '4π'],
        answer: 0,
        explain: 'T = 2π/b = 2π/2 = π——b = 2 把波形横向压成原来的一半。',
      },
      {
        id: 'graph-transform:q2',
        prompt: '把 y = sin x 的图像向左平移 π/3 个单位，得到？',
        options: ['y = sin(x − π/3)', 'y = sin(x + π/3)', 'y = sin x + π/3', 'y = sin 2x'],
        answer: 1,
        explain: '"左加右减"作用在 x 本身：x → x + π/3。+π/3 加在括号外是整体上移，不是左移。',
      },
      {
        id: 'graph-transform:q3',
        prompt: '把 sin x 振幅扩大 2 倍再整体上移 1，解析式是？',
        options: ['y = 2sin x + 1', 'y = sin 2x + 1', 'y = 2sin(x + 1)', 'y = 2(sin x + 1)'],
        answer: 0,
        explain: '振幅乘在外面（2sin x），平移加在最后（+1）。B 是压周期，C 是左右移，D 把 +1 也放大了。',
      },
    ],
  },
  {
    id: 'sequences',
    grade: 'hi',
    title: '等差数列求和',
    tagline: '高斯十岁的那招拼楼梯',
    glyph: '🪜',
    difficulty: 2,
    status: 'ready',
    experiment: 'sequence',
    hook: '把数列画成条形图就是一段楼梯；再倒扣一段上去——楼梯瞬间拼成矩形。',
    steps: [
      { title: '通项公式', body: 'aₙ = a₁ + (n−1)d：第 n 级台阶比第一级高出了 n−1 个公差。' },
      { title: '倒序相加', body: '正着放 + 倒着扣，每一列的和都是 a₁ + aₙ，拼成 n 列大矩形，取一半：Sₙ = n(a₁ + aₙ)/2。' },
      { title: '背后的思想', body: '"求未知的和"变成"算认识的矩形"——等比求和、积分求面积，玩的都是这一手。' },
    ],
    quizzes: [
      {
        id: 'sequences:q1',
        prompt: '等差数列 2, 5, 8, … 的第 10 项是？',
        options: ['29', '30', '32', '27'],
        answer: 0,
        explain: 'a₁₀ = 2 + (10−1) × 3 = 29。项数减一才乘公差。',
      },
      {
        id: 'sequences:q2',
        prompt: '1 + 2 + 3 + … + 100 = ？',
        options: ['5000', '5050', '5100', '10100'],
        answer: 1,
        explain: 'S = 100 × (1 + 100) ÷ 2 = 5050——高斯速算题的矩形原理。',
      },
      {
        id: 'sequences:q3',
        prompt: '公式 Sₙ = n(a₁+aₙ)/2 适用于？',
        options: ['任何数列', '等差数列', '递增数列', '项数为偶数时'],
        answer: 1,
        explain: '"倒序每列等和"只在等差时成立；等比数列要用另一个求和公式。',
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
    status: 'ready',
    experiment: 'tangent',
    hook: '拖动 Δx 滑杆逼近 0，亲眼看着割线一点点躺成切线。',
    steps: [
      { title: '从割线出发', body: '曲线上 P、Q 两点连一条割线，斜率 = Δy/Δx——这是学生唯一会算的"斜率"。' },
      { title: 'Q 沿着曲线爬向 P', body: 'Δx 缩小，割线绕着 P 旋转；Δx → 0 时停下的那条线就是切线，停下的斜率就是 f′(a)。' },
      { title: '极限不是"无限接近就完事"', body: 'Δx = 0.5, 0.1, 0.01… 斜率数列被一个确定的数钉死——那个"终点值"才是导数。' },
    ],
    quizzes: [
      {
        id: 'derivative-slope:q1',
        prompt: 'f(x) = x² 在 x = 2 处的导数是？',
        options: ['2', '4', '8', '6'],
        answer: 1,
        explain: '[(2+h)² − 4]/h = 4 + h → 4（h → 0）。f′(x) = 2x，f′(2) = 4。',
      },
      {
        id: 'derivative-slope:q2',
        prompt: 'f′(x₀) 的几何意义是？',
        options: ['割线斜率', '切线斜率', '曲线面积', '法线斜率'],
        answer: 1,
        explain: '导数 = 曲线在 (x₀, f(x₀)) 处切线的斜率；物理里位移导数是速度。',
      },
      {
        id: 'derivative-slope:q3',
        prompt: 'f(x) = 3x + 1，曲线上任意一点处切线斜率是？',
        options: ['3x', '1', '3', '随 x 变化'],
        answer: 2,
        explain: '直线本身就是"自己的切线"：处处斜率 3。一次函数的导数是常数。',
      },
    ],
  },
  {
    id: 'exp-vs-log',
    grade: 'hi',
    title: '指数与对数同桌',
    tagline: '关于 y = x 对称的两种生长',
    glyph: '🌡️',
    difficulty: 2,
    status: 'ready',
    experiment: 'explog',
    hook: '把 y = 2ˣ 沿对角线翻折，翻出来的正是 log₂x。',
    steps: [
      { title: '同一句话反着说', body: '指数问"a 的 x 次方是多少"，对数答"多少的 a 次方等于 y"——x、y 互换角色，图像关于 y = x 对称。' },
      { title: '两个定点', body: 'aˣ 恒过 (0, 1)，因为 a⁰ = 1；logₐx 恒过 (1, 0)，因为 logₐa = 1。' },
      { title: '同底同脾气', body: 'a > 1 时一个疯涨一个慢爬，都递增；0 < a < 1 时一起递减——反函数的单调性必然相同。' },
    ],
    quizzes: [
      {
        id: 'exp-vs-log:q1',
        prompt: 'log₂ 8 = ？',
        options: ['2', '3', '4', '8'],
        answer: 1,
        explain: '2³ = 8，所以以 2 为底 8 的对数是 3。对数问的是"次方是几"。',
      },
      {
        id: 'exp-vs-log:q2',
        prompt: '函数 y = log₃ x 恒过的定点是？',
        options: ['(0, 1)', '(1, 1)', '(1, 0)', '(3, 3)'],
        answer: 2,
        explain: 'log₃ 1 = 0，恒过 (1, 0)——和 3ˣ 的 (0, 1) 关于 y = x 成镜像。',
      },
      {
        id: 'exp-vs-log:q3',
        prompt: '若 0 < a < 1，则 y = aˣ 与 y = logₐ x 的增减性是？',
        options: ['都递增', '都递减', '一增一减', '无法确定'],
        answer: 1,
        explain: '互为反函数单调性一致；底数小于 1 时两者一起递减。',
      },
    ],
  },
]

export function lessonsOfGrade(grade: GradeId): Lesson[] {
  return LESSONS.filter((l) => l.grade === grade)
}

export function findLesson(id: string): Lesson | undefined {
  return LESSONS.find((l) => l.id === id)
}
