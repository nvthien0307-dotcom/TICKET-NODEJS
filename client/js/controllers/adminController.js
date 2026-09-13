async function roleRequests() {
  //Lấy token  trong localStorage
  const token = localStorage.getItem("token");
  if (!token) {
    return null;
  }
  try {
    //Gọi API xuống backend từ router. Để lấy danh sách organizer
    const res = await fetch("http://localhost:3000/api/admin/roleRequests", {
      method: "GET", // mặc định là GET. có thể bỏ không code dòng này
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    //Nếu token hết hạn or not admin thì thông báo lỗi
    if (!res.ok) {
      alert("Không thể truy cập trang này");
      return;
    }
    const data = await res.json();
    const requests = data.request;

    //Duyệt qua toàn bộ requests, với mỗi user_id, chỉ giữ lại dòng có created_at lớn nhất
    const latestByUser = Object.values(
      requests.reduce((acc, item) => {
        if (
          !acc[item.user_id] ||
          new Date(item.created_at) > new Date(acc[item.user_id].created_at)
        ) {
          acc[item.user_id] = item;
        }
        return acc;
      }, {}),
    );

    //
    const pendingList = latestByUser.filter(
      (item) => item.status === "pending",
    );
    const approveList = latestByUser.filter(
      (item) => item.status === "approved",
    );
    const suspendList = latestByUser.filter(
      (item) => item.status === "suspended",
    );
    const rejectList = latestByUser.filter(
      (item) => item.status === "rejected",
    );

    //Trạng thái chờ phê duyệt
    const htmlPengding = pendingList
      .map((item) => {
        // 1. Lấy đúng key quan hệ từ Backend trả về
        // 2. Thêm "|| {}" để nếu user bị null/undefined thì web KHÔNG BỊ CRASH
        const userInfo = item.users_user_id || {};
        return `  <tr>
        <td class="ps-4 fw-semibold text-dark">${userInfo.full_name}</td>
        <td>${userInfo.email}</td>
        <td class="fw-medium">${item.company_name}</td>
        <td><code>${item.tax_code}</code></td>
        <td>
          <span class="badge badge-pending px-2.5 py-1.5 rounded-pill">
            <i class="bi bi-clock me-1"></i>${item.status}
          </span>
        </td>
        <td class="text-end pe-4">
          <div class="d-flex justify-content-end gap-2">
          
            <button type="button" class="btn btn-success btn-action d-inline-flex align-items-center" onclick="approveRequest(${item.id})">
              <i class="bi bi-check-circle me-1"></i> Duyệt
            </button>

            <button type="button" class="btn btn-outline-danger btn-action d-inline-flex align-items-center" onclick = "rejectRequest(${item.id})">
              <i class="bi bi-x-circle me-1"></i> Từ chối
            </button>
          </div>
        </td>
      </tr>`;
      })
      .join("");
    document.getElementById("pending-list").innerHTML = htmlPengding;

    //trạng thái đang hoạt động
    const htmlApproved = approveList
      .map((item) => {
        // 1. Lấy đúng key quan hệ từ Backend trả về
        // 2. Thêm "|| {}" để nếu user bị null/undefined thì web KHÔNG BỊ CRASH
        const userInfo = item.users_user_id || {};
        {
        }
        return `  <tr>
        <td class="ps-4 fw-semibold text-dark">${userInfo.full_name}</td>
        <td>${userInfo.email}</td>
        <td class="fw-medium">${item.company_name}</td>
        <td><code>${item.tax_code}</code></td>
        <td>
          <span class="badge badge-pending px-2.5 py-1.5 rounded-pill">
            <i class="bi bi-clock me-1"></i>${item.status}
          </span>
        </td>
        <td class="text-end pe-4">
          <div class="d-flex justify-content-end gap-2">
          
            <button type="button" class="btn btn-success btn-action d-inline-flex align-items-center" onclick="suspendRequest(${item.id})">
              <i class="bi bi-check-circle me-1"></i>Tạm ngưng
            </button>
          </div>
        </td>
      </tr>`;
      })
      .join("");
    document.getElementById("approved-list").innerHTML = htmlApproved;

    //trạng thái tạm ngưng - xóa
    const htmlSuspened = suspendList
      .map((item) => {
        // 1. Lấy đúng key quan hệ từ Backend trả về
        // 2. Thêm "|| {}" để nếu user bị null/undefined thì web KHÔNG BỊ CRASH
        const userInfo = item.users_user_id || {};
        {
        }
        return `  <tr>
        <td class="ps-4 fw-semibold text-dark">${userInfo.full_name}</td>
        <td>${userInfo.email}</td>
        <td class="fw-medium">${item.company_name}</td>
        <td><code>${item.tax_code}</code></td>
        <td>
          <span class="badge badge-pending px-2.5 py-1.5 rounded-pill">
            <i class="bi bi-clock me-1"></i>${item.status}
          </span>
        </td>
        <td class="text-end pe-4">
          <div class="d-flex justify-content-end gap-2">
          
            <button type="button" class="btn btn-success btn-action d-inline-flex align-items-center" onclick="approveRequest(${item.id})">
              <i class="bi bi-check-circle me-1"></i>Mở
            </button>
            <button type="button" class="btn btn-success btn-action d-inline-flex align-items-center border-danger bg-danger" onclick="removeRequest(${item.id})">
              <i class="bi bi-check-circle me-1"></i>Xóa
            </button>
          </div>
        </td>
      </tr>`;
      })
      .join("");
      
    document.getElementById("suspened-list").innerHTML = htmlSuspened;

    //trạng thái từ chối
    const htmlReject = rejectList
      .map((item) => {
        // 1. Lấy đúng key quan hệ từ Backend trả về
        // 2. Thêm "|| {}" để nếu user bị null/undefined thì web KHÔNG BỊ CRASH
        const userInfo = item.users_user_id || {};
        {
        }
        return `  <tr>
        <td class="ps-4 fw-semibold text-dark">${userInfo.full_name}</td>
        <td>${userInfo.email}</td>
        <td class="fw-medium">${item.company_name}</td>
        <td><code>${item.tax_code}</code></td>
        <td>
          <span class="badge badge-pending px-2.5 py-1.5 rounded-pill">
            <i class="bi bi-clock me-1"></i>${item.status}
          </span>
        </td>
        <td class="text-end pe-4">
          <div class="d-flex justify-content-end gap-2">
          
            <button type="button" class="btn btn-success btn-action d-inline-flex align-items-center" onclick="approveRequest(${item.id})">
              <i class="bi bi-check-circle me-1"></i>
            </button>
          </div>
        </td>
      </tr>`;
      })
      .join("");
    document.getElementById("rejected-list").innerHTML = htmlReject;
  } catch (err) {
    console.error(err);
    alert("Lỗi kết nối server");
  }
}
//Gọi hàm
document.addEventListener("DOMContentLoaded", async () => {
  await roleRequests();
});

async function approveRequest(id) {
  //Lấy token từ localStorage
  const token = localStorage.getItem("token");

  if (!token) {
    alert("Vui long đăng nhập lại");
    return;
  }

  const isConfig = confirm("Xác nhận hành động này?");
  if (!isConfig) {
    return;
  }

  try {
    //Gửi request xuống backend qua API
    const res = await fetch(
      `http://localhost:3000/api/admin/roleRequests/${id}/approve`,
      {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    );
    if (!res.ok) {
      alert("Không thể gửi yêu cầu");
      return;
    }

    //backend -> frontend
    //ép kiểu json về lại object javaScript
    const data = await res.json();
    alert(data.message);
    roleRequests();
    location.reload();
  } catch (err) {
    console.error(err);
    alert("Lỗi kết nối server");
  }
}

async function rejectRequest(id) {
  const token = localStorage.getItem("token");
  if (!token) {
    return;
  }

  const reason = prompt("Nhập lý do từ chối");
  if (!reason) {
    return;
  }

  try {
    const res = await fetch(
      `http://localhost:3000/api/admin/roleRequests/${id}/reject`,
      {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ reason }),
      },
    );

    if (!res.ok) {
      alert("Không thể gửi yêu câu");
      return;
    }
    const data = await res.json();
    alert(data.message);
    roleRequests();
    location.reload();
  } catch (err) {
    console.error(err);
    alert("Lỗi kết nối server");
  }
}

async function suspendRequest(id) {
  const token = localStorage.getItem("token");
  if (!token) {
    return;
  }

  const reason = prompt("Nhập lý do tạm ngưng");
  if (!reason) {
    return;
  }

  try {
    const res = await fetch(
      `http://localhost:3000/api/admin/roleRequests/${id}/suspend`,
      {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ reason }),
      },
    );

    if (!res.ok) {
      alert("Không thể gửi yêu câu");
      return;
    }
    const data = await res.json();
    alert(data.message);
    roleRequests();
    location.reload();
  } catch (err) {
    console.error(err);
    alert("Lỗi kết nối server");
  }
}

async function removeRequest(id) {}
