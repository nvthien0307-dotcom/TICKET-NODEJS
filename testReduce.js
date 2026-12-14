const p1 = { name: "Laptop", price: 1500, inStock: true };
const p2 = { name: "Mouse", price: 50, inStock: false }; // Hết hàng -> Không tính
const p3 = { name: "Keyboard", price: 100, inStock: true };
const p4 = { name: "Monitor", price: 300, inStock: true };

const tinhTongKhoHang = (...products) => {
  return products.reduce((total, product) => {
    // Nếu inStock là true thì cộng thêm giá, ngược lại cộng 0
    return total + (product.inStock ? product.price : 0);
  }, 0);
};

// Gọi hàm (bạn sẽ tự viết định nghĩa hàm này):
const total = tinhTongKhoHang(p1, p2, p3, p4);
console.log(total); // Kỳ vọng kết quả in ra là: 1900 (1500 + 100 + 300)

const numbers = [10, 20];
const [a, b] = numbers; // Đây là Destructuring (bóc a=10, b=20)
console.log(numbers);

const colors = ["red", "green", "blue"];

const [first, second] = colors;
// Tự động gán first = "red", second = "green" theo đúng thứ tự.
