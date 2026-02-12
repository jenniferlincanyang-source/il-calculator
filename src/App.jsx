import { AnimatePresence, animate, motion as Motion } from 'framer-motion'
import {
  AlertTriangle,
  ArrowRightLeft,
  Calculator,
  Camera,
  Database,
  ChevronDown,
  Coins,
  Droplets,
  FileSpreadsheet,
  Gauge,
  Link2,
  Repeat,
  RefreshCcw,
  ShieldCheck,
  Target,
  Zap,
  Wallet2,
} from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { toPng } from 'html-to-image'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  LabelList,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  Area,
} from 'recharts'

const INITIAL_ETH = 10
const INITIAL_PRICE = 3000
const INITIAL_USD = INITIAL_ETH * INITIAL_PRICE
const MIN_CHANGE = -90
const MAX_CHANGE = 500
const SCENARIO_CHANGES = [-90, -50, 0, 50, 100, 300]

const I18N = {
  zh: {
    languageLabel: '语言',
    title: 'DEX 无常损失计算器',
    subtitle: 'Uniswap V2 模型',
    reset: '重置参数',
    exportImage: '导出图片',
    exportCsv: '导出 CSV',
    exporting: '导出中...',
    currentIl: '当前 IL %',
    netPnl: '净损益 (USD)',
    priceSimulation: '价格模拟',
    priceSimulationHint: '拖动滑块，模拟 ETH 相对初始价格从 -90% 到 +500% 的变化。',
    currentEthPrice: '当前 ETH 价格',
    priceChange: '涨跌幅',
    estimatedDailyVolume: '预估日交易量 (USD)',
    feeDays: '手续费累计天数',
    feeRate: '池子手续费率 (%)',
    feeRateHint: '默认 0.04%',
    holdValue: '持有价值',
    lpValue: 'LP 价值',
    feeIncome: '手续费收益',
    assetDistribution: '资产分布对比',
    assetDistributionHint: '价格变化后 Hold 与 LP 的 ETH / USD 数量变化。',
    hold: 'Hold',
    lp: 'LP',
    valueCurve: 'Hold 与 LP 价值曲线',
    valueCurveHint: '两条线之间阴影区域即无常损失（IL Gap）。',
    ilPercentCurve: 'IL 百分比曲线',
    ilPercentCurveHint: '该图仅展示无常损失百分比（Y 轴为 %，与价值曲线坐标不同）。',
    priceMultiple: '价格倍数',
    insightUp:
      '⚠️ ETH 价格上涨，池子正在自动卖出 ETH 换取 USD。您持有的 ETH 数量正在减少，导致您没能完全吃到涨幅。',
    insightDown:
      '⚠️ ETH 价格下跌，池子正在自动买入更多 ETH。虽然 ETH 变多了，但总价值下降得比单纯持有更快。',
    insightFlat: '价格未变化，当前无常损失接近 0%。',
    breakEvenTitle: '盈亏平衡点 (Break-even)',
    breakEvenNeedVolume: '请先输入交易量与手续费率，以估算手续费回本速度。',
    breakEvenRecovered: '当前手续费已覆盖无常损失，净收益为正。',
    breakEvenSentencePrefix: '按当前交易量，您需要持续提供流动性',
    breakEvenSentenceMid: '天，手续费收益才能完全抵消',
    breakEvenSentenceSuffix: '的无常损失。',
    lpPlusFees: 'LP + 累计手续费',
    strategyGuideTitle: 'Strategy Guide | 无常损失应对策略',
    strategyGuideHint:
      '下面六类策略并非互斥，更适合组合执行：先确定风险预算，再用费率、范围、对冲与再平衡形成完整闭环。',
    strategyCoreLogic: '核心逻辑',
    strategyRealtimeAction: '基于当前行情的操作建议',
    strategyEducationTitle: 'LP 进阶策略指南',
    strategyEducationHint:
      '以“费率、区间、相关性、对冲、激励、再平衡”六个杠杆构建策略闭环，用结构化流程替代主观判断。',
    clickToExpand: '点击卡片展开详细操作建议',
    collapseDetails: '收起建议',
    showDetails: '查看建议',
    exampleTable: '示例框架',
    ilGap: 'IL 差值',
    chartChangePrefix: '价格变化',
    optionalVolumePlaceholder: '可选，例如 1200000',
    versionCompTitle: 'Uniswap V1 / V2 / V3 版本对比',
    versionCompSubtitle: '从定价模型、资本效率到 IL 特性，三代 AMM 的核心演进一览。',
    versionCompYear: '上线年份',
    versionCompModel: '定价模型',
    versionCompEfficiency: '资本效率',
    versionCompPosition: 'LP 头寸',
    versionCompFee: '费率',
    versionCompIL: 'IL 特性',
    versionCompOracle: '价格预言机',
    v1Model: 'x*y=k（ETH 必须作为中间币）',
    v2Model: 'x*y=k（任意 ERC-20 对）',
    v3Model: '集中流动性（自定义价格区间）',
    v1Efficiency: '低',
    v2Efficiency: '低',
    v3Efficiency: '高（最高 4000x）',
    v1Position: '同质化 ERC-20 LP Token',
    v2Position: '同质化 ERC-20 LP Token',
    v3Position: '非同质化 NFT',
    v1Fee: '固定 0.3%',
    v2Fee: '固定 0.3%',
    v3Fee: '多档 0.01/0.05/0.3/1%',
    v1IL: '全范围 IL',
    v2IL: '全范围 IL',
    v3IL: '区间内 IL 放大，出区间归零',
    v1Oracle: '无',
    v2Oracle: '累积价格 TWAP',
    v3Oracle: '改进 TWAP（观测数组）',
    v3RangeTitle: 'V3 集中流动性 IL 放大效应',
    v3RangeHint: '设置 V3 价格区间，对比 V2 全范围与 V3 集中流动性下的 IL 曲线。',
    v3RangeLower: '区间下界 (%)',
    v3RangeUpper: '区间上界 (%)',
    v3Concentration: '集中倍数',
    v2ILCurve: 'V2 IL',
    v3ILCurve: 'V3 IL（区间内）',
    insightV1V2Title: 'V1 → V2 演进',
    insightV1V2: '去除 ETH 中间路由，支持任意 ERC-20 交易对，降低 gas 成本，引入 TWAP 预言机。',
    insightV2V3Title: 'V2 → V3 演进',
    insightV2V3: '集中流动性大幅提升资本效率，但 IL 在区间内被放大；LP 头寸变为 NFT，费率可选。',
    insightChoiceTitle: '版本选择建议',
    insightChoiceLowVol: '低波动资产（稳定币对）：V3 窄区间可最大化手续费收益。',
    insightChoiceHighVol: '高波动资产：V2 全范围更省心，或 V3 宽区间 + 主动管理。',
  },
  en: {
    languageLabel: 'Language',
    title: 'DEX Impermanent Loss Calculator',
    subtitle: 'Uniswap V2 model',
    reset: 'Reset',
    exportImage: 'Export Image',
    exportCsv: 'Export CSV',
    exporting: 'Exporting...',
    currentIl: 'Current IL %',
    netPnl: 'Net PnL (USD)',
    priceSimulation: 'Price Simulation',
    priceSimulationHint: 'Drag slider to simulate ETH from -90% to +500% vs initial price.',
    currentEthPrice: 'Current ETH Price',
    priceChange: 'Change',
    estimatedDailyVolume: 'Estimated Daily Volume (USD)',
    feeDays: 'Fee Days',
    feeRate: 'Pool Fee Rate (%)',
    feeRateHint: 'Default 0.04%',
    holdValue: 'Hold Value',
    lpValue: 'LP Value',
    feeIncome: 'Fee Income',
    assetDistribution: 'Asset Distribution',
    assetDistributionHint: 'Hold vs LP ETH/USD balances after price movement.',
    hold: 'Hold',
    lp: 'LP',
    valueCurve: 'Hold vs LP Value Curve',
    valueCurveHint: 'Filled area between lines represents IL gap.',
    ilPercentCurve: 'IL Percentage Curve',
    ilPercentCurveHint: 'This chart shows IL percentage only (Y-axis in %, different from value chart).',
    priceMultiple: 'Price Multiple',
    insightUp:
      '⚠️ ETH price is up. The pool is auto-selling ETH into USD, so your ETH amount shrinks and you miss part of the upside.',
    insightDown:
      '⚠️ ETH price is down. The pool is auto-buying more ETH. Even with more ETH units, total value can drop faster than pure holding.',
    insightFlat: 'Price is unchanged, so impermanent loss is close to 0%.',
    breakEvenTitle: 'Break-even',
    breakEvenNeedVolume: 'Enter volume and fee rate to estimate fee recovery speed.',
    breakEvenRecovered: 'Fees already offset IL at current settings; net PnL is positive.',
    breakEvenSentencePrefix: 'At current volume, you need',
    breakEvenSentenceMid: 'days of LP fees to fully offset',
    breakEvenSentenceSuffix: 'of impermanent loss.',
    lpPlusFees: 'LP + Accumulated Fees',
    strategyGuideTitle: 'Strategy Guide',
    strategyGuideHint:
      'These six levers work best as a combined framework: set risk budget first, then coordinate fee tier, range, hedge, and rebalance.',
    strategyCoreLogic: 'Core Logic',
    strategyRealtimeAction: 'Action Suggestion',
    strategyEducationTitle: 'LP Advanced Strategy Guide',
    strategyEducationHint:
      'Build a closed-loop process across fee tier, range, correlation, hedge, incentives, and rebalance.',
    clickToExpand: 'Click a card to expand detailed actions',
    collapseDetails: 'Collapse',
    showDetails: 'View Actions',
    exampleTable: 'Example Matrix',
    ilGap: 'IL Gap',
    chartChangePrefix: 'Price Change',
    optionalVolumePlaceholder: 'Optional, e.g. 1200000',
    versionCompTitle: 'Uniswap V1 / V2 / V3 Comparison',
    versionCompSubtitle: 'Core evolution across pricing model, capital efficiency, and IL characteristics.',
    versionCompYear: 'Launch Year',
    versionCompModel: 'Pricing Model',
    versionCompEfficiency: 'Capital Efficiency',
    versionCompPosition: 'LP Position',
    versionCompFee: 'Fee Tier',
    versionCompIL: 'IL Characteristics',
    versionCompOracle: 'Price Oracle',
    v1Model: 'x*y=k (ETH as mandatory intermediary)',
    v2Model: 'x*y=k (any ERC-20 pair)',
    v3Model: 'Concentrated liquidity (custom price range)',
    v1Efficiency: 'Low',
    v2Efficiency: 'Low',
    v3Efficiency: 'High (up to 4000x)',
    v1Position: 'Fungible ERC-20 LP Token',
    v2Position: 'Fungible ERC-20 LP Token',
    v3Position: 'Non-fungible NFT',
    v1Fee: 'Fixed 0.3%',
    v2Fee: 'Fixed 0.3%',
    v3Fee: 'Multi-tier 0.01/0.05/0.3/1%',
    v1IL: 'Full-range IL',
    v2IL: 'Full-range IL',
    v3IL: 'Amplified IL in range, zero outside',
    v1Oracle: 'None',
    v2Oracle: 'Cumulative price TWAP',
    v3Oracle: 'Improved TWAP (observation array)',
    v3RangeTitle: 'V3 Concentrated Liquidity IL Amplification',
    v3RangeHint: 'Set V3 price range to compare V2 full-range vs V3 concentrated IL curves.',
    v3RangeLower: 'Range Lower (%)',
    v3RangeUpper: 'Range Upper (%)',
    v3Concentration: 'Concentration Factor',
    v2ILCurve: 'V2 IL',
    v3ILCurve: 'V3 IL (in range)',
    insightV1V2Title: 'V1 → V2 Evolution',
    insightV1V2: 'Removed ETH intermediary routing, supports any ERC-20 pair, lower gas, introduced TWAP oracle.',
    insightV2V3Title: 'V2 → V3 Evolution',
    insightV2V3: 'Concentrated liquidity boosts capital efficiency dramatically, but amplifies IL within range; LP positions become NFTs with selectable fee tiers.',
    insightChoiceTitle: 'Version Selection Guide',
    insightChoiceLowVol: 'Low volatility (stablecoin pairs): V3 narrow range maximizes fee income.',
    insightChoiceHighVol: 'High volatility: V2 full-range is simpler, or V3 wide range + active management.',
  },
}

function formatUSD(value, locale) {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 2,
  }).format(value)
}

function formatCompactUSD(value, locale) {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: 'USD',
    notation: 'compact',
    maximumFractionDigits: 2,
  }).format(value)
}

function formatToken(value, locale, digits = 4) {
  return Number(value).toLocaleString(locale, {
    minimumFractionDigits: 0,
    maximumFractionDigits: digits,
  })
}

function formatPercent(value, locale, digits = 2) {
  return `${Number(value).toLocaleString(locale, {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  })}%`
}

function calcPoolStateByPrice(price) {
  const k = INITIAL_ETH * INITIAL_USD
  const poolEth = Math.sqrt(k / price)
  const poolUsd = Math.sqrt(k * price)
  const holdValue = INITIAL_ETH * price + INITIAL_USD
  const poolValue = poolEth * price + poolUsd
  const il = poolValue / holdValue - 1

  return {
    price,
    poolEth,
    poolUsd,
    holdValue,
    poolValue,
    il,
  }
}

function buildScenarioRows({ basePrice, feeIncome }) {
  return SCENARIO_CHANGES.map((change) => {
    const price = basePrice * (1 + change / 100)
    const state = calcPoolStateByPrice(price)
    const ilUsd = state.poolValue - state.holdValue
    const ilPercent = (state.poolValue / state.holdValue - 1) * 100

    return {
      change,
      price,
      poolEth: state.poolEth,
      poolUsd: state.poolUsd,
      lpValue: state.poolValue,
      hodlValue: state.holdValue,
      ilUsd,
      ilPercent,
      feeIncome,
      netPnl: ilUsd + feeIncome,
    }
  })
}

function AnimatedMetric({ value, formatter, className }) {
  const [displayValue, setDisplayValue] = useState(value)
  const previousValueRef = useRef(value)

  useEffect(() => {
    const controls = animate(previousValueRef.current, value, {
      duration: 0.35,
      ease: 'easeOut',
      onUpdate: (latestValue) => setDisplayValue(latestValue),
    })

    previousValueRef.current = value

    return () => controls.stop()
  }, [value])

  return <span className={className}>{formatter(displayValue)}</span>
}

function escapeCsvValue(value) {
  const cell = String(value ?? '')
  if (cell.includes('"') || cell.includes(',') || cell.includes('\n')) {
    return `"${cell.replaceAll('"', '""')}"`
  }
  return cell
}

function ScenarioTable({ rows, lang, locale, onHoverScenario }) {
  const isZh = lang === 'zh'

  return (
    <Motion.section
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
      viewport={{ once: true, amount: 0.1 }}
      className="rounded-3xl border border-white/10 bg-white/[0.04] p-4 backdrop-blur-xl sm:p-6"
    >
      <div className="mb-4 flex items-center gap-2">
        <Database className="h-4 w-4 text-violet-300" />
        <h2 className="text-lg font-semibold text-slate-100">
          {isZh ? '多场景对比表 (Multi-Scenario Comparison)' : 'Multi-Scenario Comparison'}
        </h2>
      </div>

      <div className="overflow-x-auto">
        <table className="metric-mono min-w-[1320px] w-full text-left text-xs sm:text-sm">
          <thead className="bg-slate-900/70 text-slate-400">
            <tr>
              <th className="px-3 py-2">{isZh ? '价格变动' : 'Price Move'}</th>
              <th className="px-3 py-2">{isZh ? 'ETH 价格' : 'ETH Price'}</th>
              <th className="px-3 py-2">{isZh ? 'LP中USDT' : 'LP USDT'}</th>
              <th className="px-3 py-2">{isZh ? 'LP中ETH' : 'LP ETH'}</th>
              <th className="px-3 py-2">{isZh ? 'LP 价值' : 'LP Value'}</th>
              <th className="px-3 py-2">{isZh ? 'HODL 价值' : 'HODL Value'}</th>
              <th className="px-3 py-2">{isZh ? '无常损失' : 'Impermanent Loss'}</th>
              <th className="px-3 py-2">{isZh ? 'IL%' : 'IL%'}</th>
              <th className="px-3 py-2 text-emerald-300">{isZh ? '手续费收入' : 'Fee Income'}</th>
              <th className="px-3 py-2">{isZh ? '净盈亏' : 'Net PnL'}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => {
              const netClass = row.netPnl >= 0 ? 'text-emerald-300' : 'text-rose-300'
              const moveClass = row.change >= 0 ? 'text-emerald-300' : 'text-rose-300'
              return (
                <tr
                  key={row.change}
                  onMouseEnter={() => onHoverScenario(row.change)}
                  onFocus={() => onHoverScenario(row.change)}
                  onClick={() => onHoverScenario(row.change)}
                  className="cursor-pointer border-t border-slate-800/90 transition hover:bg-white/[0.05]"
                >
                  <td className={`px-3 py-2 font-semibold ${moveClass}`}>
                    {row.change > 0 ? '+' : ''}
                    {formatPercent(row.change, locale, 0)}
                  </td>
                  <td className="px-3 py-2 text-slate-200">{formatUSD(row.price, locale)}</td>
                  <td className="px-3 py-2 text-slate-300">{formatToken(row.poolUsd, locale, 2)}</td>
                  <td className="px-3 py-2 text-slate-300">{formatToken(row.poolEth, locale, 6)}</td>
                  <td className="px-3 py-2 text-slate-200">{formatUSD(row.lpValue, locale)}</td>
                  <td className="px-3 py-2 text-slate-200">{formatUSD(row.hodlValue, locale)}</td>
                  <td className="px-3 py-2 text-rose-300">{formatUSD(row.ilUsd, locale)}</td>
                  <td className="px-3 py-2 text-rose-300">{formatPercent(row.ilPercent, locale, 2)}</td>
                  <td className="px-3 py-2 font-semibold text-emerald-300">
                    {formatUSD(row.feeIncome, locale)}
                  </td>
                  <td className={`px-3 py-2 font-semibold ${netClass}`}>{formatUSD(row.netPnl, locale)}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </Motion.section>
  )
}

function IL_Mechanism_Analysis({ lang }) {
  const isZh = lang === 'zh'

  const upSteps = isZh
    ? [
        '套利者发现池中 ETH 价格低于外部市场价格。',
        '套利者存入 USDT，从池中取走 ETH。',
        'LP 仓位中 ETH 减少，USDT 增加。',
      ]
    : [
        'Arbitrageurs detect ETH in the pool is priced below the market.',
        'They deposit USDT and remove ETH from the pool.',
        'LP inventory shifts to less ETH and more USDT.',
      ]

  const downSteps = isZh
    ? [
        '套利者发现池中 ETH 价格高于外部市场价格。',
        '套利者存入 ETH，从池中取走 USDT。',
        'LP 仓位中 USDT 减少，ETH 增加。',
      ]
    : [
        'Arbitrageurs detect ETH in the pool is priced above the market.',
        'They deposit ETH and remove USDT from the pool.',
        'LP inventory shifts to less USDT and more ETH.',
      ]

  return (
    <Motion.section
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
      viewport={{ once: true, amount: 0.2 }}
      className="rounded-3xl border border-white/10 bg-slate-900/40 p-6 backdrop-blur-xl"
    >
      <h2 className="text-lg font-semibold text-slate-100">
        {isZh
          ? '🧠 为什么 ETH 涨或跌都会产生无常损失？'
          : '🧠 Why does IL happen in both up and down moves?'}
      </h2>

      <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
        <Motion.article
          initial={{ opacity: 0, x: -28 }}
          whileInView={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.35, ease: 'easeOut' }}
          viewport={{ once: true, amount: 0.2 }}
          className="rounded-2xl border border-emerald-400/25 bg-slate-900/50 p-6"
        >
          <h3 className="mb-4 text-base font-semibold text-emerald-300">
            {isZh ? '当 ETH 价格上涨时' : 'When ETH price rises'}
          </h3>

          <div className="space-y-3">
            {upSteps.map((step, index) => (
              <div key={step} className="flex items-start gap-3">
                <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-500/20 text-xs font-semibold text-emerald-300">
                  {index + 1}
                </span>
                <p className="text-sm leading-6 text-slate-200">{step}</p>
              </div>
            ))}
            <div className="flex items-start gap-3">
              <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-500/20 text-xs font-semibold text-emerald-300">
                4
              </span>
              <p className="text-sm leading-6 text-slate-200">
                {isZh ? '结论：' : 'Conclusion: '}
                <span className="rounded-md bg-emerald-500/20 px-2 py-1 font-semibold text-emerald-200">
                  {isZh
                    ? '相当于在上涨途中不断卖飞。'
                    : 'Equivalent to continuously selling into strength.'}
                </span>
              </p>
            </div>
          </div>
        </Motion.article>

        <Motion.article
          initial={{ opacity: 0, x: 28 }}
          whileInView={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.35, ease: 'easeOut' }}
          viewport={{ once: true, amount: 0.2 }}
          className="rounded-2xl border border-rose-400/25 bg-slate-900/50 p-6"
        >
          <h3 className="mb-4 text-base font-semibold text-rose-300">
            {isZh ? '当 ETH 价格下跌时' : 'When ETH price falls'}
          </h3>

          <div className="space-y-3">
            {downSteps.map((step, index) => (
              <div key={step} className="flex items-start gap-3">
                <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-rose-500/20 text-xs font-semibold text-rose-300">
                  {index + 1}
                </span>
                <p className="text-sm leading-6 text-slate-200">{step}</p>
              </div>
            ))}
            <div className="flex items-start gap-3">
              <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-rose-500/20 text-xs font-semibold text-rose-300">
                4
              </span>
              <p className="text-sm leading-6 text-slate-200">
                {isZh ? '结论：' : 'Conclusion: '}
                <span className="rounded-md bg-rose-500/20 px-2 py-1 font-semibold text-rose-200">
                  {isZh
                    ? '相当于在下跌途中不断接盘。'
                    : 'Equivalent to continuously catching the downside flow.'}
                </span>
              </p>
            </div>
          </div>
        </Motion.article>
      </div>
    </Motion.section>
  )
}

function MathPrinciplePanel({ lang, locale, currentPrice, currentState }) {
  const isZh = lang === 'zh'
  const kValue = currentState.poolEth * currentState.poolUsd
  const y1 = currentState.poolEth
  const x1 = currentState.poolUsd
  const p1 = currentPrice
  const arbitrageExtracted = Math.max(currentState.holdValue - currentState.poolValue, 0)

  return (
    <section className="rounded-3xl border border-white/10 bg-slate-950/70 p-6 backdrop-blur-xl">
      <h2 className="text-lg font-semibold text-slate-100">
        {isZh ? '🧮 数学原理透视' : '🧮 Mathematical Mechanism Lens'}
      </h2>
      <p className="mt-1 text-sm text-slate-400">
        {isZh
          ? '用恒定乘积模型拆解 IL：变量、公式与套利路径在同一视图中实时联动。'
          : 'A single view for variables, formulas, and arbitrage path under x*y=k.'}
      </p>

      <div className="mt-4 grid gap-3 md:grid-cols-2">
        <div className="rounded-xl border border-violet-400/25 bg-violet-500/10 p-4">
          <p className="text-xs uppercase tracking-wide text-violet-300">
            {isZh ? '动态变量区' : 'Dynamic Variables'}
          </p>
          <p className="metric-mono mt-2 text-sm text-slate-100">
            k = x * y = <span className="font-semibold text-violet-300">{formatToken(kValue, locale, 4)}</span>
          </p>
          <p className="metric-mono mt-2 text-sm text-slate-100">
            y1 = sqrt(
            <span className="text-violet-300">k</span>/
            <span className="text-cyan-300">P1</span>) ={' '}
            <span className="font-semibold text-emerald-300">{formatToken(y1, locale, 6)}</span> ETH
          </p>
          <p className="metric-mono mt-2 text-sm text-slate-100">
            x1 = sqrt(
            <span className="text-violet-300">k</span>*
            <span className="text-cyan-300">P1</span>) ={' '}
            <span className="font-semibold text-emerald-300">{formatToken(x1, locale, 2)}</span> USDT
          </p>
        </div>

        <div className="rounded-xl border border-cyan-400/25 bg-cyan-500/10 p-4">
          <p className="text-xs uppercase tracking-wide text-cyan-300">
            {isZh ? '当前价格变量' : 'Current Price Variable'}
          </p>
          <p className="metric-mono mt-2 text-sm text-slate-100">
            P1 = <span className="font-semibold text-cyan-300">{formatUSD(p1, locale)}</span>
          </p>
          <p className="metric-mono mt-2 text-sm text-slate-100">
            {isZh ? '当前 LP 价值' : 'Current LP Value'} ={' '}
            <span className="font-semibold text-violet-300">{formatUSD(currentState.poolValue, locale)}</span>
          </p>
          <p className="metric-mono mt-2 text-sm text-slate-100">
            {isZh ? '当前 HODL 价值' : 'Current HODL Value'} ={' '}
            <span className="font-semibold text-cyan-300">{formatUSD(currentState.holdValue, locale)}</span>
          </p>
        </div>
      </div>

      <div className="mt-4 rounded-xl border border-white/10 bg-slate-900/60 p-4">
        <p className="text-xs uppercase tracking-wide text-slate-400">
          {isZh ? '对比计算公式 (LaTeX 风格)' : 'Comparative Formulas (LaTeX style)'}
        </p>
        <div className="metric-mono mt-3 space-y-2 text-sm text-slate-200">
          <p>
            IL = (V<sub>LP</sub> / V<sub>HODL</sub>) - 1
          </p>
          <p>
            V<sub>HODL</sub> = 10 * <span className="text-cyan-300">P1</span> + 30,000 ={' '}
            <span className="font-semibold text-cyan-300">{formatUSD(currentState.holdValue, locale)}</span>
          </p>
          <p>
            V<sub>LP</sub> = y1 * <span className="text-cyan-300">P1</span> + x1 ={' '}
            <span className="font-semibold text-violet-300">{formatUSD(currentState.poolValue, locale)}</span>
          </p>
          <p>
            IL% ={' '}
            <span className={`font-semibold ${currentState.il <= 0 ? 'text-rose-300' : 'text-emerald-300'}`}>
              {formatPercent(currentState.il * 100, locale, 3)}
            </span>
          </p>
        </div>
      </div>

      <div className="mt-4 rounded-xl border border-amber-400/25 bg-amber-500/10 p-4">
        <p className="text-xs uppercase tracking-wide text-amber-300">
          {isZh ? '套利者视角' : 'Arbitrageur Perspective'}
        </p>
        <p className="mt-2 text-sm leading-6 text-amber-100">
          {isZh ? '由于池内价格与外部市场存在偏差，套利者会通过交易把价格拉回均衡。' : 'Price dislocations are arbitraged back to market by external traders.'}
        </p>
        <p className="metric-mono mt-2 text-sm text-slate-100">
          {isZh ? '套利路径提取价值 ≈ max(V_HODL - V_LP, 0)' : 'Extracted value ≈ max(V_HODL - V_LP, 0)'} ={' '}
          <span className="font-semibold text-amber-300">{formatUSD(arbitrageExtracted, locale)}</span>
        </p>
      </div>
    </section>
  )
}

function CoreInsights({ lang, locale, currentPrice, currentState, feeIncome }) {
  const isZh = lang === 'zh'
  const k = INITIAL_ETH * INITIAL_USD
  const lpByFormula = 2 * Math.sqrt(k * currentPrice)
  const hodlByFormula = INITIAL_USD + INITIAL_ETH * currentPrice
  const ilAbs = Math.max(hodlByFormula - lpByFormula, 0)
  const profitable = feeIncome > ilAbs

  return (
    <Motion.section
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
      viewport={{ once: true, amount: 0.2 }}
      className="rounded-3xl border border-white/10 bg-white/[0.04] p-6 backdrop-blur-xl"
    >
      <h2 className="text-lg font-semibold text-slate-100">{isZh ? '核心结论总结' : 'Core Insights'}</h2>

      <div className="mt-4 grid gap-4 md:grid-cols-3">
        <article className="rounded-2xl border border-violet-400/25 bg-violet-500/10 p-4">
          <div className="mb-2 flex items-center gap-2 text-violet-300">
            <ArrowRightLeft className="h-4 w-4" />
            <p className="text-sm font-semibold">{isZh ? 'AMM本质' : 'AMM Essence'}</p>
          </div>
          <p className="text-sm leading-6 text-slate-200">
            {isZh
              ? 'x*y=k 强制维持 50:50 价值比，价格变化时池子会自动卖高买低。'
              : 'x*y=k enforces a 50:50 value mix, forcing automatic sell-high buy-low rebalancing.'}
          </p>
        </article>

        <article className="rounded-2xl border border-cyan-400/25 bg-cyan-500/10 p-4">
          <div className="mb-2 flex items-center gap-2 text-cyan-300">
            <Calculator className="h-4 w-4" />
            <p className="text-sm font-semibold">{isZh ? '数学证明' : 'Mathematical Proof'}</p>
          </div>
          <div className="metric-mono space-y-2 text-xs text-slate-100 sm:text-sm">
            <p>
              LP{isZh ? '价值' : ' Value'} = 2*sqrt(k*P) ={' '}
              <span className="font-semibold text-cyan-300">{formatUSD(lpByFormula, locale)}</span>
            </p>
            <p>
              HODL{isZh ? '价值' : ' Value'} = x0 + y0*P ={' '}
              <span className="font-semibold text-violet-300">{formatUSD(hodlByFormula, locale)}</span>
            </p>
            <p className="font-semibold text-rose-300">
              {isZh
                ? '根据均值不等式：LP价值永远 <= HODL价值'
                : 'By AM-GM inequality: LP value is always <= HODL value'}
            </p>
          </div>
        </article>

        <article className="rounded-2xl border border-emerald-400/25 bg-emerald-500/10 p-4">
          <div className="mb-2 flex items-center gap-2 text-emerald-300">
            <Coins className="h-4 w-4" />
            <p className="text-sm font-semibold">{isZh ? '盈利前提' : 'Profitability Condition'}</p>
          </div>
          <p className="text-sm leading-6 text-slate-200">
            <span className="font-semibold text-emerald-300">
              {isZh
                ? '只有 手续费收入 > 无常损失，做 LP 才盈利。'
                : 'LP is profitable only when Fee Income > Impermanent Loss.'}
            </span>
          </p>
          <div className="metric-mono mt-3 space-y-1 text-xs sm:text-sm">
            <p className="text-slate-200">
              {isZh ? '手续费收入' : 'Fee Income'}: <span className="text-emerald-300">{formatUSD(feeIncome, locale)}</span>
            </p>
            <p className="text-slate-200">
              {isZh ? '无常损失' : 'Impermanent Loss'}: <span className="text-rose-300">{formatUSD(-Math.abs(currentState.poolValue - currentState.holdValue), locale)}</span>
            </p>
            <p className={`font-semibold ${profitable ? 'text-emerald-300' : 'text-rose-300'}`}>
              {profitable
                ? isZh
                  ? '当前条件：满足盈利前提'
                  : 'Current state: profitability condition met'
                : isZh
                  ? '当前条件：尚未覆盖无常损失'
                  : 'Current state: fees not yet covering IL'}
            </p>
          </div>
        </article>
      </div>
    </Motion.section>
  )
}

function LiquidityBeginnerGuide({ lang, locale, currentPrice }) {
  const [activeTab, setActiveTab] = useState('create')
  const isZh = lang === 'zh'

  const createSteps = isZh
    ? [
        '你先设定初始 USDT/ETH 比例并创建池子。',
        `若该比例偏离外部市场价（参考 ${formatUSD(currentPrice, locale)}），会立刻出现套利空间。`,
        '套利者会快速交易，把池内价格拉回市场价格。',
        '结果：你在入池瞬间就可能承受无常损失（相当于被动以不利价格换仓）。',
      ]
    : [
        'You set the initial USDT/ETH ratio when creating the pool.',
        `If this ratio deviates from external market price (ref ${formatUSD(currentPrice, locale)}), arbitrage appears instantly.`,
        'Arbitrageurs trade immediately to bring pool price back to market.',
        'Result: IL can be realized right after creation due to adverse inventory rebalance.',
      ]

  const addSteps = isZh
    ? [
        '添加流动性时，系统读取池子当前价格。',
        '你只能按 1:1 价值比例注入两种资产（价值等额，不是数量相等）。',
        '超出比例的那部分资产不会进入头寸（通常会被退回或需要你调整）。',
        '结果：你无需重新定价，但仓位会严格锁定在当前池价结构上。',
      ]
    : [
        'When adding liquidity, the protocol reads the pool price first.',
        'You can only supply assets at a 1:1 value ratio (equal value, not equal amount).',
        'Any excess side does not enter the position and must be adjusted.',
        'Result: no custom pricing, your position is locked to current pool ratio.',
      ]

  return (
    <Motion.section
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      viewport={{ once: true, amount: 0.2 }}
      className="rounded-3xl border border-white/10 bg-white/[0.04] p-6 backdrop-blur-xl"
    >
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-lg font-semibold text-slate-100">
          {isZh ? '流动性入门指南' : 'Liquidity Starter Guide'}
        </h2>
        <div className="inline-flex rounded-lg border border-white/10 bg-slate-900/60 p-1">
          <button
            type="button"
            onClick={() => setActiveTab('create')}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition ${
              activeTab === 'create'
                ? 'bg-violet-500 text-white'
                : 'text-slate-300 hover:bg-white/[0.06]'
            }`}
          >
            {isZh ? '创建' : 'Create'}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('add')}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition ${
              activeTab === 'add'
                ? 'bg-violet-500 text-white'
                : 'text-slate-300 hover:bg-white/[0.06]'
            }`}
          >
            {isZh ? '添加' : 'Add'}
          </button>
        </div>
      </div>

      <div className="mb-4 rounded-xl border border-amber-400/30 bg-amber-500/10 p-3 text-sm text-amber-100">
        <div className="flex items-start gap-2">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
          <p>
            {isZh
              ? '创建流动性前请务必检查外部交易所价格，错误初始定价会被套利并瞬间放大损失。'
              : 'Always verify external exchange price before creating liquidity. Mispricing gets arbitraged immediately.'}
          </p>
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-4">
        {(activeTab === 'create' ? createSteps : addSteps).map((step, index) => (
          <div
            key={`${activeTab}-${step}`}
            className={`rounded-xl border p-3 ${
              activeTab === 'create'
                ? 'border-rose-400/25 bg-rose-500/10'
                : 'border-emerald-400/25 bg-emerald-500/10'
            }`}
          >
            <p
              className={`mb-2 inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold ${
                activeTab === 'create'
                  ? 'bg-rose-500/30 text-rose-200'
                  : 'bg-emerald-500/30 text-emerald-200'
              }`}
            >
              {index + 1}
            </p>
            <p className="text-sm leading-6 text-slate-100">{step}</p>
          </div>
        ))}
      </div>

      <div className="mt-4 rounded-xl border border-cyan-400/25 bg-cyan-500/10 p-4">
        <p className="metric-mono text-sm font-semibold text-cyan-200">LP Token = {isZh ? '你的股份' : 'Your Share'}</p>
        <p className="mt-1 text-sm leading-6 text-slate-100">
          {isZh
            ? 'LP Token 代表你在池子中的权益份额，同时也是你获得交易手续费分红的凭证。'
            : 'LP Token represents your pool ownership share and your claim on trading fee distributions.'}
        </p>
      </div>
    </Motion.section>
  )
}

/* ─── V3 IL math helpers ─── */
function calcV2IL(priceRatio) {
  // IL_v2 = 2*sqrt(r)/(1+r) - 1, where r = newPrice/oldPrice
  const r = priceRatio
  if (r <= 0) return -1
  return 2 * Math.sqrt(r) / (1 + r) - 1
}

function calcV3IL(priceRatio, pa, pb) {
  // Concentrated liquidity IL within [pa, pb]
  // If price outside range, LP is 100% single asset
  const sqrtR = Math.sqrt(priceRatio)
  const sqrtPa = Math.sqrt(pa)
  const sqrtPb = Math.sqrt(pb)
  if (priceRatio <= pa || priceRatio >= pb) {
    // Out of range: compare single-asset value vs hold
    if (priceRatio <= pa) {
      // All converted to token (e.g. ETH)
      return (2 * sqrtPa / (sqrtPa + sqrtPb)) * priceRatio / (0.5 * priceRatio + 0.5) - 1
    }
    // All converted to stablecoin
    return (2 * sqrtPb / (sqrtPa + sqrtPb)) / (0.5 * priceRatio + 0.5) - 1
  }
  // In range: amplified IL
  const numerator = 2 * (sqrtR - sqrtPa) / (sqrtPb - sqrtPa)
  const denominator = (priceRatio + 1) / 2
  const lpValueRatio = (sqrtR - sqrtPa + (sqrtPb - sqrtR) * priceRatio / priceRatio)
  // Simplified: use concentration factor approach
  const concFactor = 1 / (1 - sqrtPa / sqrtPb)
  const v2il = calcV2IL(priceRatio)
  return v2il * concFactor
}

function calcV3ILPrecise(priceRatio, pa, pb) {
  // More precise V3 IL using actual liquidity math
  // LP value in range: L * (sqrt(P) - sqrt(Pa)) + L * (1/sqrt(P) - 1/sqrt(Pb)) * P
  // Normalized to initial deposit = 1
  const sqrtPa = Math.sqrt(pa)
  const sqrtPb = Math.sqrt(pb)
  const sqrt1 = 1 // sqrt of initial price ratio = 1
  // Initial LP value (at price ratio = 1)
  const initY = (sqrt1 - sqrtPa) // token amount * L
  const initX = (1/sqrt1 - 1/sqrtPb) // stablecoin amount * L
  const initValue = initY * 1 + initX // at price=1
  if (initValue <= 0) return calcV2IL(priceRatio)

  if (priceRatio <= pa) {
    // All in token
    const finalY = (sqrtPa - sqrtPa) // = 0 token left? No...
    // When P < Pa, all liquidity is in the risky asset
    const finalValue = (Math.sqrt(pa) - sqrtPa + (1/sqrtPa - 1/sqrtPb)) * 0
    // Simpler: use concentration factor
    const concFactor = 1 / (1 - sqrtPa / sqrtPb)
    return Math.max(calcV2IL(priceRatio) * concFactor, -1)
  }
  if (priceRatio >= pb) {
    const concFactor = 1 / (1 - sqrtPa / sqrtPb)
    return Math.max(calcV2IL(priceRatio) * concFactor, -1)
  }

  const sqrtR = Math.sqrt(priceRatio)
  const finalY = sqrtR - sqrtPa
  const finalX = 1/sqrtR - 1/sqrtPb
  const finalValue = finalY * priceRatio + finalX
  const holdValue = initY * priceRatio + initX
  if (holdValue <= 0) return 0
  return finalValue / holdValue - 1
}

function UniswapVersionComparison({ lang, locale, priceChange }) {
  const t = I18N[lang]
  const isZh = lang === 'zh'
  const [rangeLower, setRangeLower] = useState(-30)
  const [rangeUpper, setRangeUpper] = useState(30)

  const pa = 1 + rangeLower / 100 // e.g. 0.7
  const pb = 1 + rangeUpper / 100 // e.g. 1.3
  const concFactor = pa < pb && pa > 0 ? (1 / (1 - Math.sqrt(pa) / Math.sqrt(pb))).toFixed(1) : '∞'

  // Generate chart data
  const chartData = useMemo(() => {
    const points = []
    for (let chg = -80; chg <= 300; chg += 5) {
      const ratio = 1 + chg / 100
      if (ratio <= 0) continue
      const v2il = calcV2IL(ratio) * 100
      const v3il = pa > 0 && pb > pa ? calcV3ILPrecise(ratio, pa, pb) * 100 : v2il
      points.push({
        change: chg,
        v2: Math.round(v2il * 100) / 100,
        v3: Math.max(Math.round(v3il * 100) / 100, -100),
      })
    }
    return points
  }, [pa, pb])

  // Version comparison table data
  const rows = [
    { dim: t.versionCompYear, v1: '2018', v2: '2020', v3: '2021' },
    { dim: t.versionCompModel, v1: t.v1Model, v2: t.v2Model, v3: t.v3Model },
    { dim: t.versionCompEfficiency, v1: t.v1Efficiency, v2: t.v2Efficiency, v3: t.v3Efficiency },
    { dim: t.versionCompPosition, v1: t.v1Position, v2: t.v2Position, v3: t.v3Position },
    { dim: t.versionCompFee, v1: t.v1Fee, v2: t.v2Fee, v3: t.v3Fee },
    { dim: t.versionCompIL, v1: t.v1IL, v2: t.v2IL, v3: t.v3IL },
    { dim: t.versionCompOracle, v1: t.v1Oracle, v2: t.v2Oracle, v3: t.v3Oracle },
  ]

  return (
    <section className="rounded-3xl border border-white/10 bg-slate-950/70 p-6 backdrop-blur-xl">
      <h2 className="text-lg font-semibold text-slate-100">
        {isZh ? '🔄' : '🔄'} {t.versionCompTitle}
      </h2>
      <p className="mt-1 text-sm text-slate-400">{t.versionCompSubtitle}</p>

      {/* ── Feature Comparison Table ── */}
      <div className="mt-5 overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-white/10">
              <th className="py-2 pr-3 text-left text-xs font-medium uppercase tracking-wide text-slate-400"></th>
              <th className="px-3 py-2 text-center text-xs font-semibold text-orange-300">V1</th>
              <th className="px-3 py-2 text-center text-xs font-semibold text-violet-300">V2</th>
              <th className="px-3 py-2 text-center text-xs font-semibold text-cyan-300">V3</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i} className="border-b border-white/5">
                <td className="py-2.5 pr-3 text-slate-300 font-medium whitespace-nowrap">{r.dim}</td>
                <td className="px-3 py-2.5 text-center text-slate-400 text-xs">{r.v1}</td>
                <td className="px-3 py-2.5 text-center text-slate-300 text-xs">{r.v2}</td>
                <td className="px-3 py-2.5 text-center text-cyan-200 text-xs">{r.v3}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* ── V3 IL Amplification Chart ── */}
      <div className="mt-8">
        <h3 className="text-base font-semibold text-slate-100">{t.v3RangeTitle}</h3>
        <p className="mt-1 text-sm text-slate-400">{t.v3RangeHint}</p>

        <div className="mt-4 flex flex-wrap gap-4 items-end">
          <label className="flex flex-col gap-1">
            <span className="text-xs text-slate-400">{t.v3RangeLower}</span>
            <input
              type="number"
              value={rangeLower}
              onChange={e => setRangeLower(Math.max(-99, Math.min(Number(e.target.value), rangeUpper - 1)))}
              className="w-28 rounded-lg border border-white/10 bg-slate-800 px-3 py-1.5 text-sm text-slate-100"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-xs text-slate-400">{t.v3RangeUpper}</span>
            <input
              type="number"
              value={rangeUpper}
              onChange={e => setRangeUpper(Math.max(rangeLower + 1, Math.min(Number(e.target.value), 500)))}
              className="w-28 rounded-lg border border-white/10 bg-slate-800 px-3 py-1.5 text-sm text-slate-100"
            />
          </label>
          <div className="rounded-lg border border-cyan-400/20 bg-cyan-500/10 px-3 py-1.5">
            <span className="text-xs text-slate-400">{t.v3Concentration}: </span>
            <span className="text-sm font-semibold text-cyan-300">{concFactor}x</span>
          </div>
        </div>

        <div className="mt-4 h-72">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 10, right: 20, bottom: 5, left: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
              <XAxis
                dataKey="change"
                tickFormatter={v => `${v > 0 ? '+' : ''}${v}%`}
                stroke="#64748b"
                tick={{ fontSize: 11 }}
              />
              <YAxis
                tickFormatter={v => `${v}%`}
                stroke="#64748b"
                tick={{ fontSize: 11 }}
                domain={['auto', 0]}
              />
              <Tooltip
                contentStyle={{ background: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12 }}
                labelFormatter={v => `${isZh ? '价格变化' : 'Price Change'}: ${v > 0 ? '+' : ''}${v}%`}
                formatter={(val, name) => [`${val.toFixed(2)}%`, name]}
              />
              <Line type="monotone" dataKey="v2" name={t.v2ILCurve} stroke="#a78bfa" strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="v3" name={t.v3ILCurve} stroke="#22d3ee" strokeWidth={2} dot={false} strokeDasharray="6 3" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* ── Insight Cards ── */}
      <div className="mt-8 grid gap-4 md:grid-cols-3">
        <div className="rounded-xl border border-orange-400/20 bg-orange-500/10 p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-orange-300">{t.insightV1V2Title}</p>
          <p className="mt-2 text-sm text-slate-300">{t.insightV1V2}</p>
        </div>
        <div className="rounded-xl border border-violet-400/20 bg-violet-500/10 p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-violet-300">{t.insightV2V3Title}</p>
          <p className="mt-2 text-sm text-slate-300">{t.insightV2V3}</p>
        </div>
        <div className="rounded-xl border border-cyan-400/20 bg-cyan-500/10 p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-cyan-300">{t.insightChoiceTitle}</p>
          <p className="mt-2 text-sm text-slate-300">{t.insightChoiceLowVol}</p>
          <p className="mt-1 text-sm text-slate-300">{t.insightChoiceHighVol}</p>
        </div>
      </div>
    </section>
  )
}

function StrategyEducation({
  lang,
  locale,
  priceChange,
  ilLossPercent,
  breakEvenDays,
  dailyFeeIncome,
  feeRatePct,
}) {
  const isZh = lang === 'zh'
  const absMove = Math.abs(priceChange)
  const moveLabel = `${priceChange > 0 ? '+' : ''}${formatPercent(priceChange, locale, 0)}`
  const feeRows = isZh
    ? [
        { tier: '0.01%', tierClass: 'text-emerald-300', fit: '稳定币 / 高相关资产', profile: '高频低波动，追求稳定成交', caution: '趋势行情下覆盖 IL 能力弱' },
        { tier: '0.05%', tierClass: 'text-sky-300', fit: '主流相关资产', profile: '费收与成交深度平衡', caution: '波动放大时需提升监控频率' },
        { tier: '0.30%', tierClass: 'text-violet-300', fit: 'ETH/USDC 等主流风险对', profile: '常用主力档，回补效率较高', caution: '成交转弱时回本周期拉长' },
        { tier: '1.00%', tierClass: 'text-orange-300', fit: '高波动长尾资产', profile: '单笔费率高，适合风险补偿', caution: '流动性迁移快，需严格风控' },
      ]
    : [
        { tier: '0.01%', tierClass: 'text-emerald-300', fit: 'Stable / highly correlated', profile: 'High turnover, low vol', caution: 'Weak IL coverage in trends' },
        { tier: '0.05%', tierClass: 'text-sky-300', fit: 'Major correlated pairs', profile: 'Balanced flow and fees', caution: 'Monitor vol expansion' },
        { tier: '0.30%', tierClass: 'text-violet-300', fit: 'ETH/USDC-like majors', profile: 'Core tier, stronger recovery', caution: 'Recovery slows when flow fades' },
        { tier: '1.00%', tierClass: 'text-orange-300', fit: 'High-vol long-tail', profile: 'High fee per trade', caution: 'Needs strict risk controls' },
      ]

  const strategyCards = isZh
    ? [
        {
          id: 'rebalance',
          title: '定期再平衡',
          icon: Repeat,
          logic: '用固定阈值（价格偏移、净值偏移、Delta 偏移）触发再平衡，降低情绪化追涨杀跌。',
          action: absMove >= 30 ? '当前偏移较大，建议缩短巡检周期到“日级”。' : '当前偏移可控，维持“周级”再平衡节奏。',
        },
        {
          id: 'range-adjust',
          title: '区间调整',
          icon: Target,
          logic: '区间宽度要与波动匹配：低波动收窄吃费，高波动外扩防止长期出区闲置。',
          action: absMove >= 45 ? '建议“扩区间 + 分层挂单”并提高防守仓占比。' : '维持核心区间，外层保留缓冲带。',
        },
        {
          id: 'hedge',
          title: '对冲策略',
          icon: ShieldCheck,
          logic: 'LP 本质带负 Gamma，使用永续/期权做轻量 Delta 对冲可减少单边行情机会成本。',
          action: priceChange > 0 ? '上行行情可配置 30%-50% 轻量空单对冲。' : priceChange < 0 ? '下行行情优先考虑尾部保护（看跌期权/轻仓空单）。' : '震荡市保持低频对冲即可。',
        },
        {
          id: 'stop-loss',
          title: '止损撤出',
          icon: AlertTriangle,
          logic: '提前定义撤出线（IL%、净值回撤、回本天数），在规则触发时快速减仓，避免损失复利。',
          action:
            ilLossPercent >= 8
              ? '当前 IL 已进入高压区，建议执行分批撤出并转入低分歧池。'
              : '当前 IL 压力仍可管理，继续观察回本速度并保留撤出预案。',
        },
      ]
    : [
        {
          id: 'rebalance',
          title: 'Periodic Rebalance',
          icon: Repeat,
          logic: 'Use rule-based triggers (price drift, NAV drift, delta drift) to avoid discretionary execution.',
          action: absMove >= 30 ? 'Drift is elevated; move to daily review cadence.' : 'Drift is manageable; weekly cadence is acceptable.',
        },
        {
          id: 'range-adjust',
          title: 'Range Adjustment',
          icon: Target,
          logic: 'Range width must match volatility: narrow in calm regimes, widen defensively in expansion.',
          action: absMove >= 45 ? 'Widen and ladder ranges with larger defensive allocation.' : 'Keep core range with an outer buffer band.',
        },
        {
          id: 'hedge',
          title: 'Hedging Overlay',
          icon: ShieldCheck,
          logic: 'LP carries negative gamma; a partial delta hedge dampens one-way inventory drift.',
          action: priceChange > 0 ? 'Use partial short overlay in uptrend.' : priceChange < 0 ? 'Prioritize downside tail protection in downtrend.' : 'Keep low-frequency hedge mode.',
        },
        {
          id: 'stop-loss',
          title: 'Stop-loss Exit',
          icon: AlertTriangle,
          logic: 'Pre-define IL, drawdown, and break-even thresholds, then cut exposure when the rule is triggered.',
          action: ilLossPercent >= 8 ? 'IL stress is elevated; reduce size in tranches.' : 'Stress is manageable; keep the exit plan armed.',
        },
      ]

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { delayChildren: 0.08, staggerChildren: 0.1 },
    },
  }

  const cardVariants = {
    hidden: { opacity: 0, y: 18 },
    show: { opacity: 1, y: 0, transition: { duration: 0.35, ease: 'easeOut' } },
  }

  return (
    <section className="rounded-3xl border border-white/10 bg-white/[0.04] p-4 backdrop-blur-xl sm:p-6">
      <div className="mb-4">
        <h2 className="text-xl font-semibold text-slate-100">
          {isZh ? 'LP 进阶策略指南' : 'LP Advanced Strategy Education'}
        </h2>
        <p className="mt-1 text-sm text-slate-400">
          {isZh
            ? '六大减少无常损失策略：选择费率层级、集中流动性、定期再平衡、区间调整、对冲策略、止损撤出。'
            : 'Six IL mitigation levers: fee tier, concentrated liquidity, periodic rebalance, range adjustment, hedge overlay, and stop-loss exits.'}
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <article className="rounded-2xl border border-white/10 bg-slate-900/50 p-4">
          <div className="mb-3 flex items-center gap-2">
            <Gauge className="h-4 w-4 text-violet-300" />
            <h3 className="text-sm font-semibold text-slate-100">
              {isZh ? '1) Fee Tier Table' : '1) Fee Tier Table'}
            </h3>
          </div>
          <div className="overflow-hidden rounded-xl border border-white/10 bg-white/[0.03]">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-white/[0.04] text-slate-400">
                <tr>
                  <th className="px-3 py-2 font-medium">Fee</th>
                  <th className="px-3 py-2 font-medium">{isZh ? '适用场景' : 'Use Case'}</th>
                  <th className="px-3 py-2 font-medium">{isZh ? '策略要点' : 'Core Logic'}</th>
                  <th className="px-3 py-2 font-medium">{isZh ? '风险提示' : 'Risk Note'}</th>
                </tr>
              </thead>
              <tbody>
                {feeRows.map((row) => (
                  <tr
                    key={row.tier}
                    className="border-t border-white/10 transition hover:bg-white/[0.07] hover:shadow-[0_8px_22px_-16px_rgba(168,85,247,0.9)]"
                  >
                    <td className={`px-3 py-2 font-semibold ${row.tierClass}`}>{row.tier}</td>
                    <td className="px-3 py-2 text-slate-300">{row.fit}</td>
                    <td className="px-3 py-2 text-slate-300">{row.profile}</td>
                    <td className="px-3 py-2 text-slate-400">{row.caution}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </article>

        <article className="rounded-2xl border border-white/10 bg-slate-900/50 p-4">
          <div className="mb-3 flex items-center gap-2">
            <Zap className="h-4 w-4 text-emerald-300" />
            <h3 className="text-sm font-semibold text-slate-100">
              {isZh ? '2) V2 vs V3 集中流动性' : '2) V2 vs V3 Concentration'}
            </h3>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-white/10 bg-slate-900/70 p-3">
              <p className="text-xs uppercase tracking-wide text-slate-400">V2 Full Range</p>
              <p className="mt-2 text-lg font-semibold text-slate-100">
                {isZh ? '资本利用率 ~0.5%' : 'Capital efficiency ~0.5%'}
              </p>
            </div>
            <div className="rounded-xl border border-emerald-400/40 bg-emerald-500/10 p-3">
              <p className="text-xs uppercase tracking-wide text-emerald-300">V3 Concentrated</p>
              <p className="mt-2 text-lg font-extrabold text-emerald-300">
                {isZh ? '资本利用率 ~20x ↑' : 'Capital efficiency ~20x ↑'}
              </p>
              <div className="mt-2 flex items-center gap-2 text-emerald-300">
                <Zap className="h-4 w-4" />
                <AlertTriangle className="h-4 w-4" />
              </div>
            </div>
          </div>
          <div className="mt-3 rounded-xl border border-violet-400/20 bg-violet-500/10 p-3 text-sm text-violet-100">
            {isZh
              ? `当前价格偏移 ${moveLabel}。建议采用“核心窄区间 + 外围防守区间”结构，并结合费率档位共同管理回本速度。`
              : `Current displacement ${moveLabel}. Use a core concentrated range plus defensive outer bands, coordinated with fee tiers.`}
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2 text-xs text-slate-300">
            <div className="rounded-lg border border-white/10 bg-white/[0.02] p-2">
              <p className="text-slate-500">{isZh ? '当前费率' : 'Fee Rate'}</p>
              <p className="mt-1 font-semibold text-slate-100">{feeRatePct}%</p>
            </div>
            <div className="rounded-lg border border-white/10 bg-white/[0.02] p-2">
              <p className="text-slate-500">{isZh ? '日手续费' : 'Daily Fees'}</p>
              <p className="mt-1 font-semibold text-slate-100">{formatUSD(dailyFeeIncome, locale)}</p>
            </div>
            <div className="rounded-lg border border-white/10 bg-white/[0.02] p-2">
              <p className="text-slate-500">{isZh ? '回本天数' : 'Break-even'}</p>
              <p className="mt-1 font-semibold text-slate-100">
                {Number.isFinite(breakEvenDays) ? breakEvenDays.toFixed(1) : isZh ? 'N/A' : 'N/A'}
              </p>
            </div>
          </div>
        </article>
      </div>

      <Motion.div
        variants={containerVariants}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, amount: 0.2 }}
        className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2"
      >
        {strategyCards.map((card) => {
          const Icon = card.icon
          return (
            <Motion.article
              key={card.id}
              variants={cardVariants}
              className="rounded-2xl border border-white/10 bg-slate-900/50 p-4"
            >
              <div className="mb-2 flex items-center gap-2">
                <div className="rounded-lg bg-violet-500/20 p-2 text-violet-300">
                  <Icon className="h-4 w-4" />
                </div>
                <h4 className="text-sm font-semibold text-slate-100">{card.title}</h4>
              </div>
              <p className="text-sm leading-6 text-slate-300">{card.logic}</p>
              <div className="mt-3 rounded-lg border border-emerald-400/20 bg-emerald-500/10 p-3 text-sm text-emerald-100">
                {card.action}
              </div>
            </Motion.article>
          )
        })}
      </Motion.div>
    </section>
  )
}

function App() {
  const [lang, setLang] = useState('zh')
  const [priceChange, setPriceChange] = useState(0)
  const [dailyVolume, setDailyVolume] = useState('')
  const [days, setDays] = useState('30')
  const [feeRatePct, setFeeRatePct] = useState('0.04')
  const [isExporting, setIsExporting] = useState(false)

  const dashboardRef = useRef(null)
  const locale = lang === 'zh' ? 'zh-CN' : 'en-US'
  const t = I18N[lang]

  const currentPrice = useMemo(
    () => INITIAL_PRICE * (1 + priceChange / 100),
    [priceChange],
  )

  const currentState = useMemo(
    () => calcPoolStateByPrice(currentPrice),
    [currentPrice],
  )

  const volumeNumber = Number(dailyVolume) > 0 ? Number(dailyVolume) : 0
  const activeDays = Number(days) > 0 ? Number(days) : 0
  const feeRateDecimal = Number(feeRatePct) > 0 ? Number(feeRatePct) / 100 : 0
  const dailyFeeIncome = volumeNumber * feeRateDecimal
  const feeIncome = volumeNumber * feeRateDecimal * activeDays
  const ilLossUsd = Math.max(currentState.holdValue - currentState.poolValue, 0)
  const ilLossPercent = Math.max(-currentState.il * 100, 0)
  const breakEvenDays =
    ilLossUsd <= 0 ? 0 : dailyFeeIncome > 0 ? ilLossUsd / dailyFeeIncome : Number.POSITIVE_INFINITY
  const netPnl = currentState.poolValue + feeIncome - currentState.holdValue
  const hasRecoveryGlow = netPnl > 0
  const dynamicInsight = useMemo(() => {
    if (priceChange > 0) {
      return lang === 'zh'
        ? `ETH 涨幅 ${formatPercent(priceChange, locale, 0)}，由于 LP 自动减仓，你比单纯持币少赚了 ${formatUSD(ilLossUsd, locale)}。`
        : `ETH is up ${formatPercent(priceChange, locale, 0)}. Auto rebalancing sold ETH, so you captured ${formatUSD(ilLossUsd, locale)} less than holding.`
    }

    if (priceChange < 0) {
      return lang === 'zh'
        ? `ETH 跌幅 ${formatPercent(Math.abs(priceChange), locale, 0)}，池子在下跌中持续买入 ETH，导致你较持币多承受了 ${formatUSD(ilLossUsd, locale)} 的价值回撤。`
        : `ETH is down ${formatPercent(Math.abs(priceChange), locale, 0)}. The pool keeps buying ETH on the way down, adding ${formatUSD(ilLossUsd, locale)} extra drawdown vs holding.`
    }

    return lang === 'zh'
      ? 'ETH 价格尚未偏离初始点位，当前无常损失接近 0，策略重点应放在费率与成交深度。'
      : 'Price is near the initial level. IL is close to zero, so focus on fee tier and flow quality.'
  }, [ilLossUsd, lang, locale, priceChange])

  const breakEvenNarrative = useMemo(() => {
    if (ilLossUsd <= 0 || hasRecoveryGlow) {
      return lang === 'zh'
        ? '当前手续费收益已经覆盖无常损失，净值进入正区间。'
        : 'Fees already cover IL and net PnL is positive.'
    }
    if (!Number.isFinite(breakEvenDays)) {
      return lang === 'zh'
        ? '按当前日交易量，手续费不足以回补无常损失。请提高交易量、费率或调整策略。'
        : 'At current daily volume, fees are insufficient to recover IL. Increase volume, fee tier, or adjust strategy.'
    }
    return lang === 'zh'
      ? `按当前日交易量，你需要持续提供流动性 ${Number(breakEvenDays).toLocaleString(locale, {
          minimumFractionDigits: 1,
          maximumFractionDigits: 1,
        })} 天即可抹平无常损失。`
      : `At current daily volume, you need ${Number(breakEvenDays).toLocaleString(locale, {
          minimumFractionDigits: 1,
          maximumFractionDigits: 1,
        })} days to fully recover IL via fees.`
  }, [breakEvenDays, hasRecoveryGlow, ilLossUsd, lang, locale])

  const sliderProgress = useMemo(() => {
    return ((priceChange - MIN_CHANGE) / (MAX_CHANGE - MIN_CHANGE)) * 100
  }, [priceChange])

  const holdVsLpData = useMemo(() => {
    return [
      {
        name: t.hold,
        eth: INITIAL_ETH,
        usd: INITIAL_USD,
      },
      {
        name: t.lp,
        eth: currentState.poolEth,
        usd: currentState.poolUsd,
      },
    ]
  }, [currentState.poolEth, currentState.poolUsd, t.hold, t.lp])

  const performanceCurveData = useMemo(() => {
    const points = []
    for (let change = MIN_CHANGE; change <= MAX_CHANGE; change += 10) {
      const price = INITIAL_PRICE * (1 + change / 100)
      const point = calcPoolStateByPrice(price)
      points.push({
        change,
        holdValue: point.holdValue,
        lpValue: point.poolValue,
        ilGap: point.holdValue - point.poolValue,
      })
    }
    return points
  }, [])

  const performanceCurveWithFeesData = useMemo(() => {
    return performanceCurveData.map((point) => ({
      ...point,
      lpWithFeesValue: point.lpValue + feeIncome,
    }))
  }, [performanceCurveData, feeIncome])

  const ilPercentCurveData = useMemo(() => {
    return performanceCurveData.map((point) => ({
      priceMultiple: (100 + point.change) / 100,
      ilPercent: (point.lpValue / point.holdValue - 1) * 100,
    }))
  }, [performanceCurveData])

  const scenarioRows = useMemo(() => {
    return buildScenarioRows({
      basePrice: currentPrice,
      feeIncome,
    })
  }, [currentPrice, feeIncome])

  function handleReset() {
    setPriceChange(0)
    setDailyVolume('')
    setDays('30')
    setFeeRatePct('0.04')
  }

  function handleExportCsv() {
    const rows = [
      ['Metric', 'Value'],
      ['Language', lang],
      ['Current Price (USD)', currentPrice.toFixed(2)],
      ['Price Change (%)', priceChange],
      ['Hold Value (USD)', currentState.holdValue.toFixed(2)],
      ['LP Value (USD)', currentState.poolValue.toFixed(2)],
      ['IL (%)', (currentState.il * 100).toFixed(4)],
      ['Daily Volume (USD)', volumeNumber.toFixed(2)],
      ['Fee Days', activeDays],
      ['Fee Rate (%)', Number(feeRatePct || 0).toFixed(4)],
      ['Fee Income (USD)', feeIncome.toFixed(2)],
      ['Net PnL (USD)', netPnl.toFixed(2)],
      ['Break-even Days', Number.isFinite(breakEvenDays) ? breakEvenDays.toFixed(2) : 'Infinity'],
      [],
      ['Curve Change (%)', 'Hold Value (USD)', 'LP Value (USD)', 'LP+Fees Value (USD)', 'IL Gap (USD)'],
      ...performanceCurveWithFeesData.map((point) => [
        point.change,
        point.holdValue.toFixed(2),
        point.lpValue.toFixed(2),
        point.lpWithFeesValue.toFixed(2),
        point.ilGap.toFixed(2),
      ]),
    ]

    const csv = `\uFEFF${rows
      .map((row) => row.map((cell) => escapeCsvValue(cell)).join(','))
      .join('\n')}`
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'dex-il-calculator.csv'
    link.click()
    URL.revokeObjectURL(url)
  }

  async function handleExportImage() {
    if (!dashboardRef.current || isExporting) return
    setIsExporting(true)
    try {
      const dataUrl = await toPng(dashboardRef.current, {
        cacheBust: true,
        pixelRatio: 2,
        backgroundColor: '#020617',
      })
      const link = document.createElement('a')
      link.href = dataUrl
      link.download = 'dex-il-calculator.png'
      link.click()
    } finally {
      setIsExporting(false)
    }
  }

  return (
    <main className="min-h-screen bg-[#0F172A] text-slate-100">
      <div
        ref={dashboardRef}
        className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-8"
      >
        <header className="rounded-3xl border border-white/10 bg-white/[0.04] p-4 backdrop-blur-xl sm:p-6">
          <p className="mb-3 text-xs uppercase tracking-[0.2em] text-violet-300/90">Dashboard Header</p>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-violet-500/20 p-2 text-violet-300">
                <ArrowRightLeft className="h-5 w-5" />
              </div>
              <div>
                <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">{t.title}</h1>
                <p className="text-sm text-slate-400">
                  {t.subtitle} | Initial: 10 ETH + 30,000 USD | Fee: {feeRatePct || 0}%
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1 rounded-lg border border-slate-700 p-1">
                <span className="px-2 text-xs text-slate-400">{t.languageLabel}</span>
                <button
                  type="button"
                  onClick={() => setLang('zh')}
                  className={`rounded-md px-2 py-1 text-xs transition ${
                    lang === 'zh' ? 'bg-purple-500 text-white' : 'text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  中文
                </button>
                <button
                  type="button"
                  onClick={() => setLang('en')}
                  className={`rounded-md px-2 py-1 text-xs transition ${
                    lang === 'en' ? 'bg-purple-500 text-white' : 'text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  EN
                </button>
              </div>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-700 px-3 py-2 text-xs text-slate-200 hover:bg-slate-800"
              >
                <RefreshCcw className="h-3.5 w-3.5" />
                {t.reset}
              </button>
              <button
                type="button"
                onClick={handleExportImage}
                disabled={isExporting}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-700 px-3 py-2 text-xs text-slate-200 hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Camera className="h-3.5 w-3.5" />
                {isExporting ? t.exporting : t.exportImage}
              </button>
              <button
                type="button"
                onClick={handleExportCsv}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-700 px-3 py-2 text-xs text-slate-200 hover:bg-slate-800"
              >
                <FileSpreadsheet className="h-3.5 w-3.5" />
                {t.exportCsv}
              </button>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <section className="rounded-2xl border border-violet-400/30 bg-gradient-to-br from-violet-500/20 to-fuchsia-500/10 p-4 shadow-[0_0_40px_-20px_rgba(168,85,247,0.85)]">
              <div className="mb-2 flex items-center gap-2 text-sm text-purple-200">
                <Droplets className="h-4 w-4" />
                <span>{t.currentIl}</span>
              </div>
              <AnimatedMetric
                value={currentState.il * 100}
                formatter={(value) => formatPercent(value, locale, 2)}
                className="metric-mono text-4xl font-semibold tracking-tight sm:text-5xl"
              />
            </section>

            <section
              className={`rounded-2xl border p-4 transition ${
                hasRecoveryGlow
                  ? 'border-emerald-400/70 bg-emerald-500/10 shadow-[0_0_0_1px_rgba(74,222,128,.45),0_0_34px_rgba(16,185,129,.45)]'
                  : 'border-violet-400/20 bg-violet-500/10 shadow-[0_0_40px_-22px_rgba(167,139,250,0.7)]'
              }`}
            >
              <div className="mb-2 flex items-center gap-2 text-sm text-cyan-100">
                <Wallet2 className="h-4 w-4" />
                <span>{t.netPnl}</span>
              </div>
              <AnimatedMetric
                value={netPnl}
                formatter={(value) => formatUSD(value, locale)}
                className={`metric-mono text-4xl font-semibold tracking-tight sm:text-5xl ${
                  netPnl >= 0 ? 'text-emerald-300' : 'text-rose-300'
                }`}
              />
            </section>
          </div>

          <section className="mt-4 rounded-2xl border border-emerald-400/20 bg-emerald-500/10 p-4">
            <h3 className="text-sm font-semibold text-slate-200">{t.breakEvenTitle}</h3>
            <p className="mt-2 text-sm leading-6 text-emerald-100">{breakEvenNarrative}</p>
          </section>
        </header>

        <section className="grid gap-6 lg:grid-cols-[1.7fr_1fr]">
          <article className="rounded-3xl border border-white/10 bg-white/[0.04] p-4 backdrop-blur-xl sm:p-6">
            <p className="mb-3 text-xs uppercase tracking-[0.2em] text-violet-300/90">Control Tower</p>
            <div className="mb-4 flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="text-lg font-semibold">{t.priceSimulation}</h2>
                <p className="text-sm text-slate-400">{t.priceSimulationHint}</p>
              </div>
              <div className="text-right">
                <p className="text-sm text-slate-400">{t.currentEthPrice}</p>
                <p className="metric-mono text-2xl font-semibold text-cyan-200">
                  {formatUSD(currentPrice, locale)}
                </p>
                <p className="text-sm text-slate-400">
                  {t.priceChange}: {priceChange > 0 ? '+' : ''}
                  {formatPercent(priceChange, locale, 0)}
                </p>
              </div>
            </div>

            <div className="mb-6">
              <input
                type="range"
                min={MIN_CHANGE}
                max={MAX_CHANGE}
                step={1}
                value={priceChange}
                onChange={(event) => setPriceChange(Number(event.target.value))}
                className="dex-slider h-5 w-full cursor-pointer appearance-none rounded-full"
                style={{
                  background: `linear-gradient(90deg, rgba(248,113,113,0.95) 0%, rgba(236,72,153,0.85) ${Math.max(
                    sliderProgress - 10,
                    0,
                  )}%, rgba(16,185,129,0.95) 100%)`,
                }}
              />
              <div className="mt-2 flex justify-between text-xs text-slate-400">
                <span>-90%</span>
                <span>0%</span>
                <span>+500%</span>
              </div>
            </div>

            <div className="mb-6 rounded-xl border border-violet-400/20 bg-violet-500/10 p-3 text-sm leading-6 text-violet-100">
              {dynamicInsight}
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <label className="rounded-xl border border-white/10 bg-slate-900/60 p-4">
                <p className="mb-1 text-sm text-slate-300">{t.estimatedDailyVolume}</p>
                <input
                  type="number"
                  min="0"
                  value={dailyVolume}
                  onChange={(event) => setDailyVolume(event.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm outline-none ring-purple-400/50 transition focus:ring-2"
                  placeholder={t.optionalVolumePlaceholder}
                />
              </label>

              <label className="rounded-xl border border-white/10 bg-slate-900/60 p-4">
                <p className="mb-1 text-sm text-slate-300">{t.feeDays}</p>
                <input
                  type="number"
                  min="0"
                  value={days}
                  onChange={(event) => setDays(event.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm outline-none ring-purple-400/50 transition focus:ring-2"
                />
              </label>

              <label className="rounded-xl border border-white/10 bg-slate-900/60 p-4">
                <p className="mb-1 text-sm text-slate-300">{t.feeRate}</p>
                <input
                  type="number"
                  min="0"
                  step="0.001"
                  value={feeRatePct}
                  onChange={(event) => setFeeRatePct(event.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm outline-none ring-purple-400/50 transition focus:ring-2"
                />
                <p className="mt-1 text-xs text-slate-500">{t.feeRateHint}</p>
              </label>
            </div>

            <div className="mt-4 grid gap-3 text-sm text-slate-300 sm:grid-cols-2 lg:grid-cols-3">
              <div className="rounded-xl border border-white/10 bg-slate-900/60 p-3">
                <p className="text-slate-400">{t.holdValue}</p>
                <p className="metric-mono mt-1 font-medium">{formatUSD(currentState.holdValue, locale)}</p>
              </div>
              <div className="rounded-xl border border-white/10 bg-slate-900/60 p-3">
                <p className="text-slate-400">{t.lpValue}</p>
                <p className="metric-mono mt-1 font-medium">{formatUSD(currentState.poolValue, locale)}</p>
              </div>
              <div className="rounded-xl border border-white/10 bg-slate-900/60 p-3">
                <p className="text-slate-400">{t.feeIncome}</p>
                <p className="metric-mono mt-1 font-medium">{formatUSD(feeIncome, locale)}</p>
              </div>
            </div>
          </article>

          <aside className="rounded-3xl border border-white/10 bg-white/[0.04] p-4 backdrop-blur-xl sm:p-6">
            <h2 className="text-lg font-semibold">{t.assetDistribution}</h2>
            <p className="mb-4 text-sm text-slate-400">{t.assetDistributionHint}</p>

            <div className="h-72 w-full">
              <ResponsiveContainer>
                <BarChart data={holdVsLpData} margin={{ top: 12, right: 8, left: 0, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis dataKey="name" stroke="#94a3b8" />
                  <YAxis yAxisId="eth" stroke="#60a5fa" width={46} />
                  <YAxis yAxisId="usd" orientation="right" stroke="#22d3ee" width={60} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#020617',
                      border: '1px solid #334155',
                      borderRadius: '12px',
                    }}
                    formatter={(value, name) => {
                      if (name === 'ETH') return [formatToken(value, locale, 4), 'ETH']
                      return [formatCompactUSD(value, locale), 'USD']
                    }}
                  />
                  <Bar
                    yAxisId="eth"
                    dataKey="eth"
                    name="ETH"
                    fill="#60a5fa"
                    radius={[6, 6, 0, 0]}
                    animationDuration={750}
                  >
                    <LabelList
                      dataKey="eth"
                      position="top"
                      fill="#bfdbfe"
                      formatter={(value) => `${formatToken(value, locale, 2)} ETH`}
                    />
                  </Bar>
                  <Bar
                    yAxisId="usd"
                    dataKey="usd"
                    name="USD"
                    fill="#22d3ee"
                    radius={[6, 6, 0, 0]}
                    animationDuration={750}
                  >
                    <LabelList
                      dataKey="usd"
                      position="top"
                      fill="#a5f3fc"
                      formatter={(value) => formatCompactUSD(value, locale)}
                    />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="mt-3 space-y-2 text-sm text-slate-300">
              <p>
                {t.hold}: {formatToken(INITIAL_ETH, locale)} ETH + {formatToken(INITIAL_USD, locale, 2)} USD
              </p>
              <p>
                {t.lp}: {formatToken(currentState.poolEth, locale)} ETH +{' '}
                {formatToken(currentState.poolUsd, locale, 2)} USD
              </p>
            </div>
          </aside>
        </section>

        <section className="grid gap-6 lg:grid-cols-2">
          <article className="rounded-3xl border border-white/10 bg-white/[0.04] p-4 backdrop-blur-xl sm:p-6">
            <p className="mb-3 text-xs uppercase tracking-[0.2em] text-violet-300/90">Dual-Axis Charts</p>
            <h2 className="text-lg font-semibold">{t.valueCurve}</h2>
            <p className="mb-4 text-sm text-slate-400">{t.valueCurveHint}</p>

            <div className="h-80 w-full">
              <ResponsiveContainer>
                <LineChart
                  data={performanceCurveWithFeesData}
                  margin={{ top: 12, right: 16, left: 8, bottom: 4 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis
                    dataKey="change"
                    stroke="#94a3b8"
                    tickFormatter={(value) => `${value > 0 ? '+' : ''}${value}%`}
                  />
                  <YAxis stroke="#94a3b8" tickFormatter={(value) => `${Math.round(value / 1000)}k`} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#020617',
                      border: '1px solid #334155',
                      borderRadius: '12px',
                    }}
                    formatter={(value, name) => {
                      if (name === 'ilGap') return [formatUSD(value, locale), t.ilGap]
                      if (name === 'holdValue') return [formatUSD(value, locale), t.holdValue]
                      if (name === 'lpWithFeesValue') return [formatUSD(value, locale), t.lpPlusFees]
                      return [formatUSD(value, locale), t.lpValue]
                    }}
                    labelFormatter={(value) =>
                      `${t.chartChangePrefix}: ${value > 0 ? '+' : ''}${formatPercent(value, locale, 0)}`
                    }
                  />
                  <Area
                    type="monotone"
                    dataKey="lpValue"
                    stackId="il-area"
                    stroke="none"
                    fill="transparent"
                    isAnimationActive={false}
                  />
                  <Area
                    type="monotone"
                    dataKey="ilGap"
                    stackId="il-area"
                    stroke="none"
                    fill="rgba(168,85,247,0.3)"
                    isAnimationActive={false}
                  />
                  <Line
                    type="monotone"
                    dataKey="holdValue"
                    stroke="#22d3ee"
                    strokeWidth={2.5}
                    dot={false}
                  />
                  <Line
                    type="monotone"
                    dataKey="lpValue"
                    stroke="#a78bfa"
                    strokeWidth={2.5}
                    dot={false}
                  />
                  <Line
                    type="monotone"
                    dataKey="lpWithFeesValue"
                    stroke="#34d399"
                    strokeWidth={2.5}
                    strokeDasharray="6 4"
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </article>

          <article className="rounded-3xl border border-white/10 bg-white/[0.04] p-4 backdrop-blur-xl sm:p-6">
            <h2 className="text-lg font-semibold">{t.ilPercentCurve}</h2>
            <p className="mb-4 text-sm text-slate-400">{t.ilPercentCurveHint}</p>

            <div className="h-80 w-full">
              <ResponsiveContainer>
                <LineChart data={ilPercentCurveData} margin={{ top: 12, right: 16, left: 8, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis
                    dataKey="priceMultiple"
                    stroke="#94a3b8"
                    tickFormatter={(value) => `${Number(value).toFixed(1)}x`}
                  />
                  <YAxis stroke="#94a3b8" tickFormatter={(value) => formatPercent(value, locale, 0)} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#020617',
                      border: '1px solid #334155',
                      borderRadius: '12px',
                    }}
                    formatter={(value) => [formatPercent(value, locale, 2), t.currentIl]}
                    labelFormatter={(value) => `${t.priceMultiple}: ${Number(value).toFixed(2)}x`}
                  />
                  <Line
                    type="monotone"
                    dataKey="ilPercent"
                    stroke="#f472b6"
                    strokeWidth={2.5}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </article>
        </section>

        <MathPrinciplePanel
          lang={lang}
          locale={locale}
          currentPrice={currentPrice}
          currentState={currentState}
        />

        <UniswapVersionComparison
          lang={lang}
          locale={locale}
          priceChange={priceChange}
        />

        <StrategyEducation
          lang={lang}
          locale={locale}
          priceChange={priceChange}
          ilLossPercent={ilLossPercent}
          breakEvenDays={breakEvenDays}
          dailyFeeIncome={dailyFeeIncome}
          feeRatePct={feeRatePct}
        />

        <ScenarioTable
          rows={scenarioRows}
          lang={lang}
          locale={locale}
          onHoverScenario={setPriceChange}
        />

        <IL_Mechanism_Analysis lang={lang} />

        <CoreInsights
          lang={lang}
          locale={locale}
          currentPrice={currentPrice}
          currentState={currentState}
          feeIncome={feeIncome}
        />

        <LiquidityBeginnerGuide
          lang={lang}
          locale={locale}
          currentPrice={currentPrice}
        />
      </div>
    </main>
  )
}

export default App
