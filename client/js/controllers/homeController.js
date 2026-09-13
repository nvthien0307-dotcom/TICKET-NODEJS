async function allEvents() {
  try {
    const res = await fetch("http://localhost:3000/api/events/", {
      method: "GET",
    });

    if (!res) {
      return alert("Lỗi gọi API");
    }

    const data = await res.json();
    const eventList = data.event;

    //Render events
    const html = eventList
      .map((item) => {
        return `<div class="col-md-4">
      <a
        href="/client/views/event.html?id=${item.id}""
        style=" text-decoration: none; color: white;"
      >
        <div class="collection-card">
          <span class="collection-index">${item.id}</span>
          <img src="${item.banner_image}" class="collection-avatar" alt="NFT" />
          <div class="flex-fill">
            <h5 class="collection-name">${item.title}</h5>
            <div class="d-flex justify-content-between collection-meta mt-1">
              <span>
                Location:
                <strong>${item.location}</strong>
              </span>
            </div>
            <div class="d-flex justify-content-between collection-meta mt-1">
              <span style="color: rgb(231, 137, 23);">
                Price: <strong>$${item.minPrice}</strong>
              </span>
              <span class="collection-join-now">JOIN NOW</span>
            </div>
          </div>
        </div>
      </a>
    </div>`;
      })
      .join("");

    document.getElementById("event-list").innerHTML = html;
  } catch (err) {
    console.error(err);
    alert("Lỗi kết nối server");
  }
}

// Gọi hàm khi trang web tải xong
document.addEventListener("DOMContentLoaded", allEvents);
