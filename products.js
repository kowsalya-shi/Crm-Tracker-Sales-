// Product Master Management System
checkAuth();

let products = [];
let filteredProducts = [];
let excelData = null;

// Load Products
function loadProducts() {
    console.log('📦 Loading products...');
    const saved = localStorage.getItem('products');
    
    if (saved) {
        products = JSON.parse(saved);
        console.log('✅ Loaded products:', products.length);
    } else {
        products = [];
        console.log('⚠️ No products found, starting with empty array');
    }
    
    filteredProducts = [...products];
    displayProducts();
    updateStatistics();
    loadCategoryFilters();
}

function displayProducts() {
    const tbody = document.getElementById('productsTableBody');
    
    if (filteredProducts.length === 0) {
        tbody.innerHTML = '<tr><td colspan="9" style="text-align:center; padding: 40px; color: var(--text-secondary);">No products found. Add products or import from Excel.</td></tr>';
        return;
    }
    
    tbody.innerHTML = filteredProducts.map(product => {
        const stockStatus = getStockStatus(product);
        const stockClass = stockStatus === 'Out of Stock' ? 'status-cancelled' : 
                          stockStatus === 'Low Stock' ? 'status-pending' : 'status-approved';
        
        return `
            <tr>
                <td><strong>${product.code}</strong></td>
                <td>${product.name}</td>
                <td>${product.category}</td>
                <td>$${parseFloat(product.price).toLocaleString()}</td>
                <td>
                    <span class="status-badge ${stockClass}">
                        ${product.stock} ${product.unit || 'pcs'}
                    </span>
                </td>
                <td>${product.minStock || 10}</td>
                <td>${product.unit || 'pcs'}</td>
                <td><span class="status-badge status-${product.status.toLowerCase()}">${product.status}</span></td>
                <td>
                    <button class="action-btn" onclick="editProduct('${product.code}')" title="Edit">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="action-btn" onclick="viewProduct('${product.code}')" title="View">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button class="action-btn" onclick="deleteProduct('${product.code}')" title="Delete">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            </tr>
        `;
    }).join('');
}

function getStockStatus(product) {
    const stock = parseInt(product.stock);
    const minStock = parseInt(product.minStock) || 10;
    
    if (stock === 0) return 'Out of Stock';
    if (stock <= minStock) return 'Low Stock';
    return 'In Stock';
}

function updateStatistics() {
    const total = products.length;
    const active = products.filter(p => p.status === 'Active').length;
    const lowStock = products.filter(p => {
        const stock = parseInt(p.stock);
        const minStock = parseInt(p.minStock) || 10;
        return stock > 0 && stock <= minStock;
    }).length;
    const categories = [...new Set(products.map(p => p.category))].length;
    
    document.getElementById('totalProducts').textContent = total;
    document.getElementById('activeProducts').textContent = active;
    document.getElementById('lowStockProducts').textContent = lowStock;
    document.getElementById('totalCategories').textContent = categories;
}

function loadCategoryFilters() {
    const categories = [...new Set(products.map(p => p.category))].sort();
    const select = document.getElementById('categoryFilter');
    const datalist = document.getElementById('categoryList');
    
    select.innerHTML = '<option value="">All Categories</option>' + 
        categories.map(c => `<option value="${c}">${c}</option>`).join('');
    
    datalist.innerHTML = categories.map(c => `<option value="${c}">`).join('');
}

function filterProducts() {
    const search = document.getElementById('searchProduct').value.toLowerCase();
    const category = document.getElementById('categoryFilter').value;
    const status = document.getElementById('statusFilter').value;
    const stockFilter = document.getElementById('stockFilter').value;
    
    filteredProducts = products.filter(product => {
        const matchSearch = product.code.toLowerCase().includes(search) ||
                          product.name.toLowerCase().includes(search) ||
                          (product.description || '').toLowerCase().includes(search);
        
        const matchCategory = !category || product.category === category;
        const matchStatus = !status || product.status === status;
        
        let matchStock = true;
        if (stockFilter) {
            const stockStatus = getStockStatus(product);
            if (stockFilter === 'instock') matchStock = stockStatus === 'In Stock';
            else if (stockFilter === 'lowstock') matchStock = stockStatus === 'Low Stock';
            else if (stockFilter === 'outofstock') matchStock = stockStatus === 'Out of Stock';
        }
        
        return matchSearch && matchCategory && matchStatus && matchStock;
    });
    
    displayProducts();
}

// Product Modal Functions
function openProductModal(productCode = null) {
    document.getElementById('modalTitle').innerHTML = productCode ? 
        '<i class="fas fa-edit"></i> Edit Product' : 
        '<i class="fas fa-plus"></i> Add Product';
    
    document.getElementById('productForm').reset();
    document.getElementById('productId').value = '';
    
    if (productCode) {
        const product = products.find(p => p.code === productCode);
        if (product) {
            document.getElementById('productId').value = product.id;
            document.getElementById('productCode').value = product.code;
            document.getElementById('productName').value = product.name;
            document.getElementById('productCategory').value = product.category;
            document.getElementById('productPrice').value = product.price;
            document.getElementById('productStock').value = product.stock;
            document.getElementById('productMinStock').value = product.minStock || 10;
            document.getElementById('productUnit').value = product.unit || 'pcs';
            document.getElementById('productStatus').value = product.status;
            document.getElementById('productDescription').value = product.description || '';
        }
    } else {
        // Auto-generate product code
        const nextNum = products.length + 1;
        document.getElementById('productCode').value = `PRD-${String(nextNum).padStart(4, '0')}`;
    }
    
    document.getElementById('productModal').classList.add('active');
}

function closeProductModal() {
    document.getElementById('productModal').classList.remove('active');
}

// Save Product
document.getElementById('productForm').addEventListener('submit', (e) => {
    e.preventDefault();
    
    const productData = {
        id: document.getElementById('productId').value || Date.now(),
        code: document.getElementById('productCode').value.trim(),
        name: document.getElementById('productName').value.trim(),
        category: document.getElementById('productCategory').value.trim(),
        price: parseFloat(document.getElementById('productPrice').value),
        stock: parseInt(document.getElementById('productStock').value),
        minStock: parseInt(document.getElementById('productMinStock').value) || 10,
        unit: document.getElementById('productUnit').value.trim() || 'pcs',
        status: document.getElementById('productStatus').value,
        description: document.getElementById('productDescription').value.trim(),
        created: new Date().toISOString()
    };
    
    // Check for duplicate code
    const existingIndex = products.findIndex(p => p.code === productData.code && p.id != productData.id);
    if (existingIndex >= 0) {
        showNotification('Product code already exists!', 'error');
        return;
    }
    
    // Update or add
    const index = products.findIndex(p => p.id == productData.id);
    if (index >= 0) {
        products[index] = { ...products[index], ...productData };
        showNotification('Product updated successfully', 'success');
    } else {
        products.push(productData);
        showNotification('Product added successfully', 'success');
    }
    
    localStorage.setItem('products', JSON.stringify(products));
    loadProducts();
    closeProductModal();
});

function editProduct(code) {
    openProductModal(code);
}

function viewProduct(code) {
    const product = products.find(p => p.code === code);
    if (!product) return;
    
    const stockStatus = getStockStatus(product);
    alert(`Product Details:\n\nCode: ${product.code}\nName: ${product.name}\nCategory: ${product.category}\nPrice: $${product.price}\nStock: ${product.stock} ${product.unit}\nMin Stock: ${product.minStock}\nStatus: ${stockStatus}\nDescription: ${product.description || 'N/A'}`);
}

function deleteProduct(code) {
    if (!confirm(`Delete product ${code}? This cannot be undone!`)) return;
    
    products = products.filter(p => p.code !== code);
    localStorage.setItem('products', JSON.stringify(products));
    showNotification('Product deleted successfully', 'success');
    loadProducts();
}

// Excel Export
function exportProducts() {
    if (typeof XLSX === 'undefined') {
        showNotification('Excel library not loaded', 'error');
        return;
    }
    
    const data = products.map(p => ({
        'Product Code': p.code,
        'Product Name': p.name,
        'Category': p.category,
        'Unit Price': p.price,
        'Stock Quantity': p.stock,
        'Min Stock Level': p.minStock || 10,
        'Unit': p.unit || 'pcs',
        'Status': p.status,
        'Stock Status': getStockStatus(p),
        'Description': p.description || ''
    }));
    
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Products');
    XLSX.writeFile(wb, `Products_${new Date().toISOString().split('T')[0]}.xlsx`);
    
    showNotification('Products exported successfully', 'success');
}

// Excel Import
function openImportModal() {
    document.getElementById('importModal').classList.add('active');
    document.getElementById('previewSection').style.display = 'none';
    document.getElementById('excelFile').value = '';
}

function closeImportModal() {
    document.getElementById('importModal').classList.remove('active');
    excelData = null;
}

function downloadTemplate() {
    if (typeof XLSX === 'undefined') {
        showNotification('Excel library not loaded', 'error');
        return;
    }
    
    const template = [
        {
            'Product Code': 'PRD-0001',
            'Product Name': 'Laptop Dell XPS 15',
            'Category': 'Electronics',
            'Unit Price': 1500,
            'Stock Quantity': 50,
            'Min Stock Level': 10,
            'Unit': 'pcs',
            'Status': 'Active',
            'Description': 'High-performance laptop'
        },
        {
            'Product Code': 'PRD-0002',
            'Product Name': 'Office Chair',
            'Category': 'Furniture',
            'Unit Price': 250,
            'Stock Quantity': 30,
            'Min Stock Level': 5,
            'Unit': 'pcs',
            'Status': 'Active',
            'Description': 'Ergonomic office chair'
        }
    ];
    
    const ws = XLSX.utils.json_to_sheet(template);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Products');
    XLSX.writeFile(wb, 'Product_Import_Template.xlsx');
    
    showNotification('Template downloaded successfully', 'success');
}

function previewExcel() {
    const file = document.getElementById('excelFile').files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = (e) => {
        try {
            const data = new Uint8Array(e.target.result);
            const workbook = XLSX.read(data, { type: 'array' });
            const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
            excelData = XLSX.utils.sheet_to_json(firstSheet);
            
            if (excelData.length === 0) {
                showNotification('Excel file is empty', 'error');
                return;
            }
            
            // Show preview
            const preview = excelData.slice(0, 5);
            const table = document.getElementById('previewTable');
            const headers = Object.keys(preview[0]);
            
            table.innerHTML = `
                <thead>
                    <tr>${headers.map(h => `<th>${h}</th>`).join('')}</tr>
                </thead>
                <tbody>
                    ${preview.map(row => `
                        <tr>${headers.map(h => `<td>${row[h] || ''}</td>`).join('')}</tr>
                    `).join('')}
                </tbody>
            `;
            
            document.getElementById('previewSection').style.display = 'block';
            showNotification(`Preview loaded: ${excelData.length} rows found`, 'success');
        } catch (error) {
            console.error('Error reading Excel:', error);
            showNotification('Error reading Excel file', 'error');
        }
    };
    reader.readAsArrayBuffer(file);
}

function importProducts() {
    if (!excelData || excelData.length === 0) {
        showNotification('No data to import', 'error');
        return;
    }
    
    let imported = 0;
    let updated = 0;
    let skipped = 0;
    
    excelData.forEach(row => {
        // Flexible column mapping
        const code = row['Product Code'] || row['Code'] || row['SKU'];
        const name = row['Product Name'] || row['Name'] || row['Product'];
        const category = row['Category'];
        const price = row['Price'] || row['Unit Price'];
        const stock = row['Stock'] || row['Stock Quantity'] || row['Quantity'];
        
        // Validate required fields
        if (!code || !name || !category || !price || stock === undefined) {
            skipped++;
            return;
        }
        
        const productData = {
            id: Date.now() + imported,
            code: String(code).trim(),
            name: String(name).trim(),
            category: String(category).trim(),
            price: parseFloat(price),
            stock: parseInt(stock),
            minStock: parseInt(row['Min Stock'] || row['Min Stock Level'] || row['Minimum Stock'] || 10),
            unit: String(row['Unit'] || row['UOM'] || 'pcs').trim(),
            status: String(row['Status'] || 'Active').trim(),
            description: String(row['Description'] || '').trim(),
            created: new Date().toISOString()
        };
        
        // Check if product exists
        const existingIndex = products.findIndex(p => p.code === productData.code);
        if (existingIndex >= 0) {
            products[existingIndex] = { ...products[existingIndex], ...productData };
            updated++;
        } else {
            products.push(productData);
            imported++;
        }
    });
    
    localStorage.setItem('products', JSON.stringify(products));
    loadProducts();
    closeImportModal();
    
    showNotification(`Import complete: ${imported} new, ${updated} updated, ${skipped} skipped`, 'success');
}

// Global API for integration
window.getProducts = () => products.filter(p => p.status === 'Active');
window.getProductByCode = (code) => products.find(p => p.code === code);
window.updateProductStock = (code, quantity) => {
    const product = products.find(p => p.code === code);
    if (product) {
        product.stock = Math.max(0, product.stock - quantity);
        localStorage.setItem('products', JSON.stringify(products));
        return true;
    }
    return false;
};

// Search functionality
document.getElementById('searchProduct').addEventListener('input', filterProducts);

// Initialize
console.log('🚀 Initializing products page...');
loadProducts();
