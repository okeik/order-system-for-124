const ADMIN_PASSWORD = "ILoveFreeDream";
let currentSeat = null;

// 每天 00:00 清空資料
function scheduleDailyClear() {
  const now = new Date();
  const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0);
  const timeout = tomorrow - now;

  setTimeout(() => {
    localStorage.removeItem("orders");
    alert("已清空今天的所有訂單！");
    scheduleDailyClear();
    if(currentSeat) displaySeatOrders(currentSeat);
  }, timeout);
}
scheduleDailyClear();

// 確認座號
function loadSeatOrders() {
  const seat = parseInt(document.getElementById("seat-number").value);
  if(isNaN(seat) || seat < 1 || seat > 31) {
    alert("請輸入有效座號 (1~31)");
    return;
  }
  currentSeat = seat;
  document.getElementById("order-input").style.display = "block";
  displaySeatOrders(seat);
}

// 使用者送出訂單
function submitOrder() {
  if(currentSeat === null) {
    alert("請先輸入座號！");
    return;
  }

  const name = document.getElementById("dish-name").value.trim();
  const price = parseInt(document.getElementById("dish-price").value);

  if(!name || isNaN(price) || price <= 0) {
    alert("請輸入正確的餐點名稱與價錢！");
    return;
  }

  let allOrders = JSON.parse(localStorage.getItem("orders")) || [];
  const orderItem = { seat: currentSeat, name, price };
  allOrders.push(orderItem);
  localStorage.setItem("orders", JSON.stringify(allOrders));

  displaySeatOrders(currentSeat);
  document.getElementById("dish-name").value = "";
  document.getElementById("dish-price").value = "";
}

// 顯示座號訂單
function displaySeatOrders(seat) {
  const orderList = document.getElementById("order-items");
  const allOrders = JSON.parse(localStorage.getItem("orders")) || [];
  orderList.innerHTML = "";
  let total = 0;

  allOrders.forEach((item, index) => {
    if(item.seat === seat) {
      const li = document.createElement("li");
      li.textContent = `${item.name} - ${item.price}元`;

      const deleteBtn = document.createElement("button");
      deleteBtn.textContent = "刪除";
      deleteBtn.className = "delete-btn";
      deleteBtn.onclick = () => deleteSeatOrder(index, seat);
      li.appendChild(deleteBtn);

      orderList.appendChild(li);
      total += item.price;
    }
  });

  document.getElementById("total").textContent = total;
}

// 刪除使用者自己的訂單
function deleteSeatOrder(index, seat) {
  let allOrders = JSON.parse(localStorage.getItem("orders")) || [];
  if(allOrders[index].seat === seat) {
    allOrders.splice(index,1);
    localStorage.setItem("orders", JSON.stringify(allOrders));
    displaySeatOrders(seat);
  }
}

// 管理者查看所有訂單（按座號排序）
function viewAllOrders() {
  const password = document.getElementById("admin-password").value;
  const display = document.getElementById("all-orders");
  display.innerHTML = "";

  if(password !== ADMIN_PASSWORD) {
    alert("密碼錯誤！");
    return;
  }

  let allOrders = JSON.parse(localStorage.getItem("orders")) || [];
  if(allOrders.length === 0) {
    display.innerHTML = "<p>目前沒有任何訂單</p>";
    return;
  }

  // 按座號排序
  allOrders.sort((a,b) => a.seat - b.seat);

  allOrders.forEach((item, index) => {
    const div = document.createElement("div");
    div.textContent = `座號 ${item.seat} - ${item.name} - ${item.price}元`;

    const deleteBtn = document.createElement("button");
    deleteBtn.textContent = "刪除";
    deleteBtn.className = "delete-btn";
    deleteBtn.onclick = () => deleteAdminOrder(index);

    div.appendChild(deleteBtn);
    display.appendChild(div);
  });
}

// 管理者刪除任意訂單
function deleteAdminOrder(index) {
  let allOrders = JSON.parse(localStorage.getItem("orders")) || [];
  allOrders.splice(index,1);
  localStorage.setItem("orders", JSON.stringify(allOrders));
  viewAllOrders();
  if(currentSeat) displaySeatOrders(currentSeat);
}

// 初始化
if(currentSeat) displaySeatOrders(currentSeat);
