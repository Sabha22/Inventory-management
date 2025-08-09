// script.js
document.addEventListener('DOMContentLoaded', () => {
  const productForm = document.getElementById('productForm');
  const productTableBody = document.querySelector('#productTable tbody');

  const editModalEl = document.getElementById('editModal');
  const editModal = new bootstrap.Modal(editModalEl);
  const editForm = document.getElementById('editForm');

  // Load products
  async function fetchProducts() {
    try {
      const res = await fetch('/api/products');
      const data = await res.json();
      productTableBody.innerHTML = '';
      data.forEach(p => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
          <td>${escapeHtml(p.name)}</td>
          <td>${p.quantity}</td>
          <td>${Number(p.price).toFixed(2)}</td>
          <td>${escapeHtml(p.category || '')}</td>
          <td>
            <button class="btn btn-sm btn-outline-primary me-1" data-id="${p.id}" data-action="edit">Edit</button>
            <button class="btn btn-sm btn-outline-danger" data-id="${p.id}" data-action="delete">Delete</button>
          </td>
        `;
        productTableBody.appendChild(tr);
      });
    } catch (err) {
      alert('Failed to fetch products');
      console.error(err);
    }
  }

  // Add product
  productForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const product = {
      name: document.getElementById('name').value.trim(),
      quantity: document.getElementById('quantity').value,
      price: document.getElementById('price').value,
      category: document.getElementById('category').value.trim(),
    };
    try {
      const res = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(product)
      });
      if (!res.ok) throw await res.json();
      productForm.reset();
      await fetchProducts();
    } catch (err) {
      alert('Failed to add product');
      console.error(err);
    }
  });

  // Table action delegation (edit/delete)
  productTableBody.addEventListener('click', async (e) => {
    const btn = e.target.closest('button');
    if (!btn) return;
    const id = btn.dataset.id;
    const action = btn.dataset.action;

    if (action === 'edit') {
      // fetch product and open modal
      const res = await fetch(`/api/products`);
      const products = await res.json();
      const p = products.find(x => String(x.id) === String(id));
      if (!p) return alert('Product not found');

      document.getElementById('editId').value = p.id;
      document.getElementById('editName').value = p.name;
      document.getElementById('editQuantity').value = p.quantity;
      document.getElementById('editPrice').value = p.price;
      document.getElementById('editCategory').value = p.category || '';
      editModal.show();
    }

    if (action === 'delete') {
      if (!confirm('Delete this product?')) return;
      try {
        const res = await fetch(`/api/products/${id}`, { method: 'DELETE' });
        if (!res.ok) throw new Error('Delete failed');
        await fetchProducts();
      } catch (err) {
        alert('Failed to delete');
        console.error(err);
      }
    }
  });

  // Save edits
  editForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('editId').value;
    const payload = {
      name: document.getElementById('editName').value.trim(),
      quantity: document.getElementById('editQuantity').value,
      price: document.getElementById('editPrice').value,
      category: document.getElementById('editCategory').value.trim(),
    };
    try {
      const res = await fetch(`/api/products/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw await res.json();
      editModal.hide();
      await fetchProducts();
    } catch (err) {
      alert('Failed to save');
      console.error(err);
    }
  });

  // basic HTML escape
  function escapeHtml(unsafe) {
    return unsafe
      ? unsafe.replace(/[&<>"']/g, (m) => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;' }[m]))
      : '';
  }

  // initial load
  fetchProducts();
});
