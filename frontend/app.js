const residents = [
  {
    id: 1,
    name: "王阿姨",
    room: "3A-208",
    careLevel: "一级护理",
    status: "pending",
    wallet: 1200,
    monthlyBill: 5800,
    risk: "warning",
    bills: [
      {
        month: "2024-05",
        amount: 5800,
        status: "pending",
        discount: 600,
        received: 5200,
        items: [
          { label: "床位费", amount: 2600, days: 31 },
          { label: "护理费", amount: 1500, days: 31 },
          { label: "伙食费", amount: 1200, days: 31 },
          { label: "增值服务", amount: 500, days: 31 }
        ],
        benefits: [
          { type: "国补消费券", amount: 300 },
          { type: "长护险", amount: 300 }
        ]
      },
      {
        month: "2024-04",
        amount: 5800,
        status: "settled",
        discount: 300,
        received: 5500,
        items: [
          { label: "床位费", amount: 2600, days: 30 },
          { label: "护理费", amount: 1500, days: 30 },
          { label: "伙食费", amount: 1200, days: 30 },
          { label: "单项费用", amount: 500, days: 30 }
        ],
        benefits: [
          { type: "优惠券", amount: 300 }
        ]
      }
    ],
    payments: [
      {
        date: "2024-05-05",
        amount: 4000,
        method: "银行转账",
        source: "对公账户",
        cashier: "李敏",
        bill: "2024-05"
      },
      {
        date: "2024-04-02",
        amount: 5500,
        method: "支付宝",
        source: "子女账户",
        cashier: "张强",
        bill: "2024-04"
      }
    ],
    walletRecords: [
      { date: "2024-05-02", type: "充值", amount: 2000, benefit: "国补 200", balance: 1200 },
      { date: "2024-04-28", type: "扣费-伙食费", amount: -900, benefit: "", balance: 2000 },
      { date: "2024-04-01", type: "扣费-床位费", amount: -2600, benefit: "", balance: 2900 }
    ]
  },
  {
    id: 2,
    name: "李大爷",
    room: "2B-115",
    careLevel: "二级护理",
    status: "settled",
    wallet: 6800,
    monthlyBill: 4600,
    risk: "normal",
    bills: [
      {
        month: "2024-05",
        amount: 4600,
        status: "settled",
        discount: 0,
        received: 4600,
        items: [
          { label: "床位费", amount: 2200, days: 31 },
          { label: "护理费", amount: 1000, days: 31 },
          { label: "伙食费", amount: 900, days: 31 },
          { label: "保留床位", amount: 500, days: 15 }
        ],
        benefits: []
      }
    ],
    payments: [
      {
        date: "2024-05-01",
        amount: 4600,
        method: "微信",
        source: "长子账户",
        cashier: "李敏",
        bill: "2024-05"
      }
    ],
    walletRecords: [
      { date: "2024-05-01", type: "充值", amount: 5000, benefit: "长护险 500", balance: 6800 },
      { date: "2024-04-28", type: "扣费-伙食费", amount: -900, benefit: "", balance: 1800 }
    ]
  },
  {
    id: 3,
    name: "张叔叔",
    room: "1C-302",
    careLevel: "自理",
    status: "overdue",
    wallet: 300,
    monthlyBill: 4200,
    risk: "danger",
    bills: [
      {
        month: "2024-05",
        amount: 4200,
        status: "overdue",
        discount: 0,
        received: 0,
        items: [
          { label: "床位费", amount: 2200, days: 31 },
          { label: "伙食费", amount: 900, days: 31 },
          { label: "护理费", amount: 600, days: 31 },
          { label: "增值服务", amount: 500, days: 31 }
        ],
        benefits: []
      }
    ],
    payments: [
      {
        date: "2024-03-30",
        amount: 4200,
        method: "现金",
        source: "孙女账户",
        cashier: "张强",
        bill: "2024-03"
      }
    ],
    walletRecords: [
      { date: "2024-05-03", type: "扣费-床位费", amount: -2200, benefit: "", balance: 300 },
      { date: "2024-04-28", type: "扣费-伙食费", amount: -900, benefit: "", balance: 2500 },
      { date: "2024-04-01", type: "充值", amount: 2500, benefit: "优惠券 200", balance: 3400 }
    ]
  }
];

const currency = value => `¥${(value ?? 0).toLocaleString("zh-CN", { minimumFractionDigits: 0 })}`;
const percent = value => `${(value * 100).toFixed(0)}%`;

const views = document.querySelectorAll(".view");
const navButtons = document.querySelectorAll(".nav-btn");
const filterButtons = document.querySelectorAll(".filter-btn");
const searchInput = document.getElementById("search-input");
const tableBody = document.getElementById("resident-table-body");
const reportRangeSelect = document.getElementById("report-range");

const detailSection = document.getElementById("resident-detail");
const detailName = document.getElementById("detail-name");
const detailMeta = document.getElementById("detail-meta");
const detailWallet = document.getElementById("detail-wallet");
const detailStatus = document.getElementById("detail-status");
const detailRisk = document.getElementById("detail-risk");
const billTableBody = document.getElementById("bill-table-body");
const paymentTableBody = document.getElementById("payment-table-body");
const walletTableBody = document.getElementById("wallet-table-body");

const tabButtons = document.querySelectorAll(".tab-btn");
const tabContents = document.querySelectorAll(".tab-content");
const toast = document.getElementById("toast");
const modal = document.getElementById("bill-modal");
const modalBody = document.getElementById("modal-body");

let selectedStatus = "all";
let selectedResident = null;

function renderSummaryMetrics() {
  const totals = residents.reduce(
    (acc, resident) => {
      const monthBill = resident.bills.find(b => b.month === "2024-05") ?? resident.bills[0];
      acc.billed += monthBill?.amount ?? 0;
      acc.received += monthBill?.received ?? 0;
      acc.wallet += resident.wallet;
      return acc;
    },
    { billed: 0, received: 0, wallet: 0 }
  );

  const rate = totals.billed ? totals.received / totals.billed : 0;
  document.getElementById("metric-billed").textContent = currency(totals.billed);
  document.getElementById("metric-paid").textContent = currency(totals.received);
  document.getElementById("metric-collection-rate").textContent = percent(rate);
  document.getElementById("metric-wallet").textContent = currency(totals.wallet);
}

function renderResidents() {
  const keyword = searchInput.value.trim();
  const filtered = residents.filter(resident => {
    const matchesKeyword = !keyword || resident.name.includes(keyword) || resident.room.includes(keyword);
    const matchesStatus = selectedStatus === "all" || resident.status === selectedStatus;
    return matchesKeyword && matchesStatus;
  });

  tableBody.innerHTML = filtered
    .map(
      resident => `
      <tr>
        <td>${resident.name}</td>
        <td>${resident.room}</td>
        <td>${resident.careLevel}</td>
        <td>${currency(resident.monthlyBill)}</td>
        <td><span class="status-tag" data-status="${resident.status}">${statusText(resident.status)}</span></td>
        <td>${currency(resident.wallet)}</td>
        <td><button class="view-btn" data-id="${resident.id}">查看详情</button></td>
      </tr>
    `
    )
    .join("");
}

function statusText(status) {
  if (status === "settled") return "已结清";
  if (status === "pending") return "未结清";
  return "欠费";
}

function riskText(risk) {
  if (risk === "danger") return "费用骤降预警";
  if (risk === "warning") return "费用下降关注";
  return "费用正常";
}

function renderResidentDetail(resident) {
  selectedResident = resident;
  detailName.textContent = resident.name;
  detailMeta.textContent = `${resident.room} · ${resident.careLevel}`;
  detailWallet.textContent = currency(resident.wallet);

  if (resident.risk) {
    detailRisk.textContent = riskText(resident.risk);
    detailRisk.dataset.risk = resident.risk;
    detailRisk.classList.remove("hidden");
  } else {
    delete detailRisk.dataset.risk;
    detailRisk.classList.add("hidden");
  }

  const currentBill = resident.bills[0];
  const currentStatus = currentBill ? statusText(currentBill.status) : "--";
  detailStatus.textContent = `${currentStatus} ${currentBill ? currency(currentBill.amount) : ""}`;

  renderBillTable(resident);
  renderPaymentTable(resident);
  renderWalletTable(resident);
}

function renderBillTable(resident) {
  billTableBody.innerHTML = resident.bills
    .map(
      bill => `
      <tr>
        <td>${bill.month}</td>
        <td>${currency(bill.amount)}</td>
        <td><span class="status-tag" data-status="${bill.status}">${statusText(bill.status)}</span></td>
        <td>${bill.discount ? `- ${currency(bill.discount)}` : "--"}</td>
        <td>${currency(bill.received)}</td>
        <td><button class="ghost" data-bill="${bill.month}">查看明细</button></td>
      </tr>
    `
    )
    .join("");
}

function renderPaymentTable(resident) {
  paymentTableBody.innerHTML = resident.payments
    .map(
      payment => `
      <tr>
        <td>${payment.date}</td>
        <td>${currency(payment.amount)}</td>
        <td>${payment.method}</td>
        <td>${payment.source}</td>
        <td>${payment.cashier}</td>
        <td>${payment.bill}</td>
      </tr>
    `
    )
    .join("");
}

function renderWalletTable(resident) {
  walletTableBody.innerHTML = resident.walletRecords
    .map(
      record => `
      <tr>
        <td>${record.date}</td>
        <td>${record.type}</td>
        <td class="${record.amount < 0 ? "negative" : ""}">${record.amount < 0 ? "-" : ""}${currency(Math.abs(record.amount))}</td>
        <td>${record.benefit || "--"}</td>
        <td>${currency(record.balance)}</td>
      </tr>
    `
    )
    .join("");
}

function renderTrend(range) {
  const months = ["2023-12", "2024-01", "2024-02", "2024-03", "2024-04", "2024-05", "2024-06", "2024-07", "2024-08", "2024-09", "2024-10", "2024-11"];
  const series = months.map((month, index) => ({
    month,
    value: 3000 + index * 200 + Math.round(Math.random() * 600)
  }));

  const slice = series.slice(-range);
  const max = Math.max(...slice.map(item => item.value));
  const trendChart = document.getElementById("trend-chart");
  trendChart.innerHTML = slice
    .map(item => {
      const height = (item.value / max) * 100;
      return `<div class="chart-bar" style="height:${height}%"><strong>${item.month}</strong><span>${currency(item.value)}</span></div>`;
    })
    .join("");
}

function renderComposition() {
  const categories = [
    { label: "床位费", value: 7400, color: "rgba(63,94,251,0.9)" },
    { label: "护理费", value: 3100, color: "rgba(39,174,96,0.9)" },
    { label: "伙食费", value: 3000, color: "rgba(243,156,18,0.9)" },
    { label: "增值服务", value: 1200, color: "rgba(231,76,60,0.9)" }
  ];

  const total = categories.reduce((sum, item) => sum + item.value, 0);
  let startAngle = 0;
  const segments = categories
    .map(item => {
      const angle = total ? (item.value / total) * 360 : 0;
      const segment = `${item.color} ${startAngle}deg ${(startAngle + angle).toFixed(2)}deg`;
      startAngle += angle;
      return segment;
    })
    .join(", ");

  const pieChart = document.getElementById("composition-chart");
  pieChart.style.background = segments ? `conic-gradient(${segments})` : "#f0f2f8";

  const legend = document.getElementById("composition-legend");
  legend.innerHTML = categories
    .map(item => {
      const ratio = total ? ((item.value / total) * 100).toFixed(1) : 0;
      return `<li><span style="background:${item.color}"></span>${item.label} · ${currency(item.value)} (${ratio}%)</li>`;
    })
    .join("");
}

function renderReportTable() {
  const body = document.getElementById("report-table-body");
  body.innerHTML = residents
    .map(resident => {
      const latestBill = resident.bills[0];
      const arrears = Math.max(latestBill.amount - latestBill.received, 0);
      const reminder = arrears > 0 ? (resident.status === "overdue" ? "已催缴" : "待跟进") : "--";
      return `
        <tr>
          <td>${resident.name}</td>
          <td>${latestBill.month}</td>
          <td>${currency(latestBill.amount)}</td>
          <td>${currency(latestBill.received)}</td>
          <td>${currency(arrears)}</td>
          <td>${reminder}</td>
        </tr>
      `;
    })
    .join("");
}

function switchView(targetId) {
  views.forEach(view => view.classList.toggle("active", view.id === targetId));
  navButtons.forEach(btn => btn.classList.toggle("active", btn.dataset.target === targetId));

  if (targetId === "resident-detail" && !selectedResident && residents.length) {
    renderResidentDetail(residents[0]);
  }
}

function switchTab(targetId) {
  tabButtons.forEach(btn => btn.classList.toggle("active", btn.dataset.tab === targetId));
  tabContents.forEach(content => content.classList.toggle("hidden", content.id !== `tab-${targetId}`));
}

function attachEventListeners() {
  navButtons.forEach(button => {
    button.addEventListener("click", () => switchView(button.dataset.target));
  });

  filterButtons.forEach(button => {
    button.addEventListener("click", () => {
      filterButtons.forEach(btn => btn.classList.remove("active"));
      button.classList.add("active");
      selectedStatus = button.dataset.status;
      renderResidents();
    });
  });

  searchInput.addEventListener("input", renderResidents);

  tableBody.addEventListener("click", event => {
    const button = event.target.closest("button[data-id]");
    if (!button) return;
    const resident = residents.find(item => item.id === Number(button.dataset.id));
    switchView("resident-detail");
    renderResidentDetail(resident);
  });

  document.querySelector(".detail-actions").addEventListener("click", event => {
    const action = event.target.dataset.action;
    if (!action) return;

    if (action === "print") {
      window.print();
      return;
    }

    showToast(`${detailName.textContent}：${actionText(action)}操作已记录`);
  });

  tabButtons.forEach(button => {
    button.addEventListener("click", () => switchTab(button.dataset.tab));
  });

  billTableBody.addEventListener("click", event => {
    const button = event.target.closest("button[data-bill]");
    if (!button) return;
    const bill = selectedResident.bills.find(item => item.month === button.dataset.bill);
    openBillModal(selectedResident, bill);
  });

  modal.addEventListener("click", event => {
    if (event.target.dataset.close !== undefined || event.target === modal) {
      modal.classList.add("hidden");
    }
  });

  reportRangeSelect.addEventListener("change", () => {
    renderTrend(Number(reportRangeSelect.value));
  });
}

function actionText(action) {
  switch (action) {
    case "generate-bill":
      return "生成账单";
    case "charge-wallet":
      return "预存金充值";
    case "record-payment":
      return "收款";
    case "add-fee":
      return "录入杂费";
    default:
      return "操作";
  }
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.remove("hidden");
  setTimeout(() => toast.classList.add("hidden"), 2200);
}

function openBillModal(resident, bill) {
  const daysTotal = bill.items.reduce((sum, item) => sum + (item.days || 0), 0);
  modalBody.innerHTML = `
    <div class="bill-summary">
      <h4>${resident.name} · ${bill.month}</h4>
      <p>账单金额：${currency(bill.amount)} ｜ 优惠抵扣：${bill.discount ? currency(bill.discount) : "无"} ｜ 实收：${currency(bill.received)}</p>
    </div>
    <h4>费用明细</h4>
    <table class="modal-table">
      <thead>
        <tr>
          <th>项目</th>
          <th>金额</th>
          <th>天数</th>
        </tr>
      </thead>
      <tbody>
        ${bill.items
          .map(item => `<tr><td>${item.label}</td><td>${currency(item.amount)}</td><td>${item.days || "--"}</td></tr>`)
          .join("")}
      </tbody>
    </table>
    <h4>优惠抵扣</h4>
    ${bill.benefits.length
      ? `<ul>${bill.benefits.map(item => `<li>${item.type}：- ${currency(item.amount)}</li>`).join("")}</ul>`
      : "<p>无</p>"}
    <p class="bill-footer">账单天数合计：${daysTotal} 天</p>
  `;
  modal.classList.remove("hidden");
}

function init() {
  renderSummaryMetrics();
  renderResidents();
  renderTrend(Number(reportRangeSelect.value));
  renderComposition();
  renderReportTable();
  attachEventListeners();
}

init();
