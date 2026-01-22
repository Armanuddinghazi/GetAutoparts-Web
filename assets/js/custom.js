$(document).ready(function () {
  function showToast(message, type = "success") {
    Toastify({
      text: message,
      duration: 2000,
      gravity: "top",
      position: "right",
      backgroundColor: type === "success" ? "#28a745" : "#dc3545",
      close: true,
    }).showToast();
  }

  function triggerConfettiFromCartIcon() {
    const cartBox = document.querySelector(".price-cart");
    const trolleyImg = cartBox.querySelectorAll("a ");
    const rect = cartBox.getBoundingClientRect();

    confetti({
      particleCount: 100,
      spread: 60,
      origin: {
        x: rect.left / window.innerWidth,
        y: rect.top / window.innerHeight,
      },
    });

    trolleyImg.classList.add("shake-animation");

    // Remove shake class after animation ends
    trolleyImg.addEventListener(
      "animationend",
      () => {
        trolleyImg.classList.remove("shake-animation");
      },
      { once: true }
    );
  }

  // cart save in localStorage
  let cart = JSON.parse(localStorage.getItem("myCart")) || {};

  function saveCart() {
    localStorage.setItem("myCart", JSON.stringify(cart));
  }

  //   update badge count

  function updateCartBadge() {
    const totalCount = Object.values(cart).reduce(
      (sum, item) => sum + item.quantity,
      0
    );
    $(".cart-badge").text(totalCount);
  }

  updateCartBadge();
  function updateCartUI() {
    const $cartItems = $("#cart-items");
    const $orderList = $(".order-list");
    $cartItems.find(".cart-sidebar-list").remove();
    $cartItems.empty();
    $orderList.find(".order-item").remove();

    let subtotal = 0;
    const cartItems = Object.values(cart);

    if (cartItems.length === 0) {
      $("#empty-cart-message").show();
    } else {
      $("#empty-cart-message").hide();
    }
    cartItems.forEach((item) => {
      const totalGBP = item.price * item.quantity;
      subtotal += totalGBP;

      const convertedPrice = (
        item.price * currencyRates[selectedCurrency].rate
      ).toFixed(2);
      const convertedTotal = (
        totalGBP * currencyRates[selectedCurrency].rate
      ).toFixed(2);

      $cartItems.append(`
          <li class="cart-sidebar-list">
              <div class="cart-img-box">
               <img src="${item.image}" class="cart-img"  alt="${item.name}" />
             </div>
           
            <div class="mn-pro-content">
              <div class="cart-pro-title">${item.name}</div>
              <span class="cart-price">${currencyRates[selectedCurrency].symbol}${convertedPrice} x ${item.quantity}</span>
              <div class="qty-plus-minus">
                <input class="qty-input" type="text"  value="${item.quantity}" readonly/>     
              </div>
              <a href="javascript:void(0)" class="cart-remove-item" data-id="${item.id}">×</a>
            </div>
          </li>
        `);

      // Order summary
      $orderList.prepend(`
      <li class="p_relative d_block clearfix pt_17 pb_16 order-item">
        <h6 class="fs_15 lh_20 pull-left fw_normal">${item.name}</h6>
        <span class="p_relative d_block pull-right fs_15 fw_medium font_family_inter color_black">
          ${currencyRates[selectedCurrency].symbol}${convertedTotal}
        </span>
      </li>
    `);
    });

    const vatGBP = subtotal * 0.2;
    const totalGBP = subtotal + vatGBP;

    const vat = (vatGBP * currencyRates[selectedCurrency].rate).toFixed(2);
    const total = (totalGBP * currencyRates[selectedCurrency].rate).toFixed(2);
    const subtotalConverted = (
      subtotal * currencyRates[selectedCurrency].rate
    ).toFixed(2);

    $(".sub-total").text(
      `${currencyRates[selectedCurrency].symbol}${subtotalConverted}`
    );
    $(".vat").text(`${currencyRates[selectedCurrency].symbol}${vat}`);
    $(".total-price").text(`${currencyRates[selectedCurrency].symbol}${total}`);
    $(".order-list .sub-total span").text(
      `${currencyRates[selectedCurrency].symbol}${subtotalConverted}`
    );
    $(".order-list .order-total span").text(
      `${currencyRates[selectedCurrency].symbol}${total}`
    );
    $(".order-total-pay").text(
      `${currencyRates[selectedCurrency].symbol}${total}`
    );
  }

  const currencyRates = {
    USD: { rate: 1.25, symbol: "$" },
    EUR: { rate: 1.15, symbol: "€" },
    INR: { rate: 103, symbol: "₹" },
    AED: { rate: 4.6, symbol: "د.إ" },
    GBP: { rate: 1, symbol: "£" },
  };

  function updateProductPrices() {
  $(".price span").each(function () {
    const text = $(this).text(); 
    const numbers = text.match(/\d+/g);

    if (numbers && numbers.length >= 2) {
      const minPrice = (parseFloat(numbers[0]) * currencyRates[selectedCurrency].rate).toFixed(2);
      const maxPrice = (parseFloat(numbers[1]) * currencyRates[selectedCurrency].rate).toFixed(2);
      $(this).text(`${currencyRates[selectedCurrency].symbol}${minPrice} to ${currencyRates[selectedCurrency].symbol}${maxPrice}`);
    }
  });
}


  // Default currency
  let selectedCurrency = "GBP";

  $("select[name='make']").on("change", function () {
    selectedCurrency = $(this).val(); // Get selected currency
    updateCartUI(); // Re-render UI with new currency
    updateProductPrices(); // Update static product prices (outside cart)
  });
  $(document).on("click", ".add-cart", function () {
    const $card = $(this).closest(".product-block-one");
    const id = $card.data("id");
    const name = $card.data("name");
    const price = parseFloat($card.data("price"));
    const image = $card.data("img");

    if (cart[id]) {
      cart[id].quantity += 1;
    } else {
      cart[id] = { id, name, price, image, quantity: 1 };
    }
    saveCart();
    updateCartUI();
    updateCartBadge();
    // triggerConfettiFromCartIcon();
    showToast("Product added to cart!", "success");
  });

  // Eye icon click – show modal with that product's data
  $(document).on("click", ".view-product", function () {
    const $card = $(this).closest(".mn-product-card");
    const id = $card.data("id");
    const name = $card.data("name");
    const price = parseFloat($card.data("price"));
    const image = $card.data("img");

    selectedProduct = { id, name, price, image };

    $("#modal-img").attr("src", image);
    $("#modal-name").text(name);
    $("#modal-desc").text("Freshly made Chutney Powder."); // customize
    $("#modal-price").text(`$${price}`);
    $(".qty-input").val(1);
  });

  // Increment quantity
  $(document).on("click", ".qty-inc", function () {
    const $input = $(this).siblings(".qty-input");
    let val = parseInt($input.val()) || 1;
    $input.val(val + 1);
    updateModalTotal($input);
  });

  // Decrement quantity
  $(document).on("click", ".qty-dec", function () {
    const $input = $(this).siblings(".qty-input");
    let val = parseInt($input.val()) || 1;
    if (val > 1) $input.val(val - 1);
    updateModalTotal($input);
  });

  // Update modal total function
  function updateModalTotal($input) {
    const qty = parseInt($input.val());
    const unitPrice = parseFloat($("#modal-price").text()) || 0;
    const total = unitPrice * qty;

    $("#modal-total").text(total.toFixed(2));
  }
  // Modal Add To Cart
  $(document).on("click", ".modal-add-cart", function () {
    const qty = parseInt($(".qty-input").val()) || 1;
    const { id, name, price, image } = selectedProduct;

    if (cart[id]) {
      cart[id].quantity += qty;
    } else {
      cart[id] = { id, name, price, image, quantity: qty };
    }

    saveCart();
    updateCartUI();
    updateCartBadge();
    triggerConfettiFromCartIcon();
    showToast("Product added to cart!");
    $("#quickview_modal").modal("hide");
  });

  $(document).on("click", ".cart-remove-item", function () {
    const id = $(this).data("id");
    delete cart[id];
    saveCart();
    updateCartUI();
    updateCartBadge();
    showToast("Item removed from cart", "error");
  });

  //   $(".mn-cart-close").click(() => $(".mn-cart-inner").hide());
  updateCartUI();
});

// table add products wishlist and add to cart products
document.addEventListener("DOMContentLoaded", function () {
  const cartData = JSON.parse(localStorage.getItem("myCart")) || {};
  const tbody = document.querySelector(".cart-table-content tbody");

  function updateCartTable() {
    tbody.innerHTML = "";

    if (Object.keys(cartData).length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="5" style="text-align:center;">🛒 Cart is empty</td>
        </tr>
      `;
      return;
    }

    Object.values(cartData).forEach((item) => {
      const total = item.price * item.quantity;

      const row = document.createElement("tr");
      row.className = "mn-cart-product";
      row.innerHTML = `
        <td data-label="Product" class="mn-cart-pro-name">
          <a href="#">
            <img class="mn-cart-pro-img" src="${item.image}" width="50" alt="">
          </a>
        </td>
        <td data-label="Name">
         <h6 class="title-product">${item.name}</h6>

        </td>

        <td data-label="Price" class="mn-cart-pro-price">
          <span class="amount">&#8377;${item.price.toFixed(2)}</span>
        </td>
        <td data-label="Quantity" class="mn-cart-pro-qty" style="text-align: center;">
          <div class="cart-qty-plus-minus">
            <input class="cart-plus-minus" type="text" value="${
              item.quantity
            }" readonly>
          </div>
        </td>
        <td data-label="Total" class="mn-cart-pro-subtotal">
          &#8377;${total.toFixed(2)}
        </td>
        <td data-label="Remove" class="mn-cart-pro-remove">
          <a href="#" class="delete-item" data-id="${item.id}">
            <i class="fa fa-times"></i>
          </a>
        </td>
      `;
      tbody.appendChild(row);
    });
  }

  // Delete item on click
  tbody.addEventListener("click", function (e) {
    if (e.target.closest(".delete-item")) {
      e.preventDefault();
      const id = e.target.closest(".delete-item").dataset.id;
      delete cartData[id];
      localStorage.setItem("myCart", JSON.stringify(cartData));
      updateCartTable();
    }
  });

  updateCartTable();
});
