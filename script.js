// Initialize jsPDF
window.jsPDF = window.jspdf.jsPDF;

document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('invoiceForm');
    const addProductButton = document.getElementById('addProduct');
    const productsContainer = document.getElementById('productsContainer');
    const invoicePreview = document.getElementById('invoicePreview');
    const downloadPdfButton = document.getElementById('downloadPdf');
    const editInvoiceButton = document.getElementById('editInvoice');
    const currencySelect = document.getElementById('currencySelect');
    const includeTaxCheckbox = document.getElementById('includeTax');
    const taxRateInput = document.getElementById('taxRate');
    const taxRateGroup = document.getElementById('taxRateGroup');
    const paymentStatusSelect = document.getElementById('paymentStatus');
    const customInvoiceId = document.getElementById('customInvoiceId');
    let invoiceNumber = 1000;
    let selectedCurrency = currencySelect.value;

    // Handle tax checkbox
    includeTaxCheckbox.addEventListener('change', function() {
        taxRateGroup.style.display = this.checked ? 'block' : 'none';
    });

    // Update currency when selection changes
    currencySelect.addEventListener('change', function() {
        selectedCurrency = this.value;
    });

    // Add new product entry
    addProductButton.addEventListener('click', function() {
        const productEntry = document.createElement('div');
        productEntry.className = 'product-entry';
        productEntry.innerHTML = `
            <div class="form-group">
                <label>Product Name:</label>
                <input type="text" class="product-name" required>
            </div>
            <div class="form-group">
                <label>Quantity:</label>
                <input type="number" class="product-quantity" required min="1">
            </div>
            <div class="form-group">
                <label>Price:</label>
                <input type="number" class="product-price" required min="0" step="0.01">
            </div>
        `;
        productsContainer.appendChild(productEntry);
    });

    // Generate Invoice
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        
        // Get form values
        const companyName = document.getElementById('companyName').value;
        const companyAddress = document.getElementById('companyAddress').value;
        const companyPhone = document.getElementById('companyPhone').value;
        const companyEmail = document.getElementById('companyEmail').value;
        const clientName = document.getElementById('clientName').value;
        const clientAddress = document.getElementById('clientAddress').value;

        // Get products
        const products = [];
        const productEntries = document.querySelectorAll('.product-entry');
        productEntries.forEach(entry => {
            products.push({
                name: entry.querySelector('.product-name').value,
                quantity: parseInt(entry.querySelector('.product-quantity').value),
                price: parseFloat(entry.querySelector('.product-price').value)
            });
        });

        // Calculate totals
        const subtotal = products.reduce((sum, product) => 
            sum + (product.quantity * product.price), 0);
        const includeTax = includeTaxCheckbox.checked;
        const taxRate = parseFloat(taxRateInput.value) / 100;
        const tax = includeTax ? subtotal * taxRate : 0;
        const total = subtotal + tax;

        // Update tax row visibility
        const taxRow = document.querySelector('tr:nth-last-child(2)');
        taxRow.style.display = includeTax ? '' : 'none';
        if (includeTax) {
            taxRow.cells[0].textContent = `Tax (${taxRateInput.value}%):`;
        }

        // Update preview
        document.getElementById('invoiceNumber').textContent = invoiceNumber++;
        document.getElementById('invoiceDate').textContent = new Date().toLocaleDateString();
        const paymentStatus = paymentStatusSelect.value;
        const paymentStatusElement = document.getElementById('previewPaymentStatus');
        paymentStatusElement.textContent = paymentStatus;
        paymentStatusElement.className = paymentStatus;
        document.getElementById('previewCompanyName').textContent = companyName;
        document.getElementById('previewCompanyAddress').textContent = companyAddress;
        document.getElementById('previewCompanyPhone').textContent = companyPhone;
        document.getElementById('previewCompanyEmail').textContent = companyEmail;
        document.getElementById('previewClientName').textContent = clientName;
        document.getElementById('previewClientAddress').textContent = clientAddress;

        // Update products table
        const productsList = document.getElementById('previewProductsList');
        productsList.innerHTML = '';
        products.forEach(product => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${product.name}</td>
                <td>${product.quantity}</td>
                <td>${selectedCurrency}${product.price.toFixed(2)}/unit</td>
                <td>${selectedCurrency}${(product.quantity * product.price).toFixed(2)}</td>
            `;
            productsList.appendChild(row);
        });

        // Update totals
        document.getElementById('previewSubtotal').textContent = `${selectedCurrency}${subtotal.toFixed(2)}`;
        document.getElementById('previewTax').textContent = `${selectedCurrency}${tax.toFixed(2)}`;
        document.getElementById('previewTotal').textContent = `${selectedCurrency}${total.toFixed(2)}`;

        // Show preview
        form.style.display = 'none';
        invoicePreview.style.display = 'block';
    });

    // Download PDF
    downloadPdfButton.addEventListener('click', function() {
        const element = document.querySelector('.invoice-content');
        const pdfOptions = {
            scale: 2,
            useCORS: true,
            scrollX: 0,
            scrollY: 0,
            windowWidth: element.offsetWidth,
            windowHeight: element.offsetHeight
        };
        
        // Update invoice number if custom ID is provided
        if (customInvoiceId.value.trim() !== '') {
            document.getElementById('invoiceNumber').textContent = customInvoiceId.value;
        }

        html2canvas(element, pdfOptions).then(canvas => {
            const imgData = canvas.toDataURL('image/png');
            const pdf = new jsPDF({
                orientation: 'portrait',
                unit: 'mm',
                format: 'a4'
            });
            
            const pdfWidth = pdf.internal.pageSize.getWidth();
            const pdfHeight = pdf.internal.pageSize.getHeight();
            
            pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
            pdf.save(`invoice-${document.getElementById('invoiceNumber').textContent}.pdf`);
        });
    });

    // Edit Invoice
    editInvoiceButton.addEventListener('click', function() {
        invoicePreview.style.display = 'none';
        form.style.display = 'block';
    });
});
