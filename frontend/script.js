
const API_URL = "http://127.0.0.1:5000";

let categoryChartInstance = null;
let monthlyChartInstance = null;
let productChartInstance = null;
let stateChartInstance = null;
let cityChartInstance = null;


async function getData(endpoint) {

    try {

        const response = await fetch(API_URL + endpoint);

        if (!response.ok) {

            throw new Error(
                `API request failed: ${endpoint} (${response.status})`
            );

        }

        return await response.json();

    } catch (error) {

        console.error(`API Error: ${endpoint}`, error);

        throw error;

    }

}

function formatRevenue(value) {

    const amount = Number(value || 0);

    return "₹" + amount.toLocaleString("en-IN");

}

function formatNumber(value) {

    return Number(value || 0).toLocaleString("en-IN");

}

function destroyChart(chartInstance) {

    if (chartInstance) {

        chartInstance.destroy();

    }

}


function showLoading(
    elementId,
    message = "Loading..."
) {

    const element =
        document.getElementById(elementId);

    if (element) {

        element.innerHTML = `
            <tr>
                <td colspan="10"
                    style="text-align:center;">
                    ${message}
                </td>
            </tr>
        `;

    }

}

function showTableError(
    elementId,
    message = "Unable to load data"
) {

    const element =
        document.getElementById(elementId);

    if (element) {

        element.innerHTML = `
            <tr>
                <td colspan="10"
                    style="text-align:center;">
                    ${message}
                </td>
            </tr>
        `;

    }

}

async function loadCategorySales() {

    try {

        showLoading("categoryTable");

        const data =
            await getData("/api/category-sales");

        console.log(
            "Category Sales:",
            data
        );

        const table =
            document.getElementById(
                "categoryTable"
            );


        if (table) {

            table.innerHTML = "";


            data.forEach(row => {

                const tr =
                    document.createElement("tr");


                const category =
                    row.category ||
                    "Unknown";


                const revenue =
                    Number(
                        row.total_revenue || 0
                    );


                tr.innerHTML = `
                    <td>${category}</td>
                    <td>${formatRevenue(revenue)}</td>
                `;


                table.appendChild(tr);

            });

        }

        const canvas =
            document.getElementById(
                "categoryChart"
            );


        if (
            canvas &&
            typeof Chart !== "undefined"
        ) {

            destroyChart(
                categoryChartInstance
            );


            const labels =
                data.map(
                    row =>
                        row.category ||
                        "Unknown"
                );


            const values =
                data.map(
                    row =>
                        Number(
                            row.total_revenue || 0
                        )
                );


            categoryChartInstance =
                new Chart(
                    canvas,
                    {

                        type: "doughnut",


                        data: {

                            labels: labels,


                            datasets: [{

                                label:
                                    "Revenue",

                                data:
                                    values,

                                backgroundColor: [
                                    "#2563eb",
                                    "#10b981",
                                    "#f59e0b",
                                    "#8b5cf6",
                                    "#ef4444"
                                ],

                                borderColor:
                                    "#ffffff",

                                borderWidth: 3,

                                hoverOffset: 8

                            }]

                        },


                        options: {

                            responsive: true,

                            maintainAspectRatio:
                                false,

                            cutout: "58%",


                            plugins: {

                                legend: {

                                    position:
                                        "bottom",

                                    labels: {

                                        padding: 18,

                                        usePointStyle:
                                            true

                                    }

                                },


                                tooltip: {

                                    callbacks: {

                                        label:
                                            function(
                                                context
                                            ) {

                                                return (
                                                    context.label +
                                                    ": " +
                                                    formatRevenue(
                                                        context.raw
                                                    )
                                                );

                                            }

                                    }

                                }

                            }

                        }

                    }
                );

        }


        return data;

    } catch (error) {

        console.error(
            "Category Sales Error:",
            error
        );


        showTableError(
            "categoryTable",
            "Unable to load category sales"
        );


        return [];

    }

}

async function loadMonthlySales() {

    try {

        const data =
            await getData(
                "/api/monthly-sales"
            );


        console.log(
            "Monthly Sales:",
            data
        );


        data.sort(
            (a, b) =>
                String(
                    a.year_month || ""
                ).localeCompare(
                    String(
                        b.year_month || ""
                    )
                )
        );


        const labels =
            data.map(
                row =>
                    row.year_month ||
                    row.month ||
                    "Unknown"
            );


        const values =
            data.map(
                row =>
                    Number(
                        row.total_revenue ||
                        row.total_sales ||
                        row.sales ||
                        0
                    )
            );

        const canvas =
            document.getElementById(
                "monthlyChart"
            );


        if (
            canvas &&
            typeof Chart !== "undefined"
        ) {

            destroyChart(
                monthlyChartInstance
            );


            monthlyChartInstance =
                new Chart(
                    canvas,
                    {

                        type: "line",


                        data: {

                            labels: labels,


                            datasets: [{

                                label:
                                    "Monthly Revenue",

                                data:
                                    values,

                                borderColor:
                                    "#2563eb",

                                backgroundColor:
                                    "rgba(37, 99, 235, 0.15)",

                                borderWidth: 3,

                                pointBackgroundColor:
                                    "#2563eb",

                                pointBorderColor:
                                    "#ffffff",

                                pointBorderWidth: 2,

                                pointRadius: 5,

                                pointHoverRadius: 7,

                                tension: 0.3,

                                fill: true

                            }]

                        },


                        options: {

                            responsive: true,

                            maintainAspectRatio:
                                false,


                            interaction: {

                                intersect: false,

                                mode: "index"

                            },


                            scales: {

                                x: {

                                    grid: {

                                        display:
                                            false

                                    }

                                },


                                y: {

                                    beginAtZero:
                                        true,


                                    grid: {

                                        color:
                                            "rgba(0, 0, 0, 0.08)"

                                    },


                                    ticks: {

                                        callback:
                                            function(
                                                value
                                            ) {

                                                return (
                                                    "₹" +
                                                    Number(
                                                        value
                                                    ).toLocaleString(
                                                        "en-IN"
                                                    )
                                                );

                                            }

                                    }

                                }

                            },


                            plugins: {

                                legend: {

                                    display: true,

                                    position: "top"

                                },


                                tooltip: {

                                    callbacks: {

                                        label:
                                            function(
                                                context
                                            ) {

                                                return (
                                                    "Revenue: " +
                                                    formatRevenue(
                                                        context.raw
                                                    )
                                                );

                                            }

                                    }

                                }

                            }

                        }

                    }
                );

        }


        return data;

    } catch (error) {

        console.error(
            "Monthly Sales Error:",
            error
        );


        return [];

    }

}

async function loadProductSales() {

    try {

        const data =
            await getData(
                "/api/product-sales"
            );


        console.log(
            "Product Sales:",
            data
        );

        data.sort(
            (a, b) =>
                Number(
                    b.total_revenue || 0
                ) -
                Number(
                    a.total_revenue || 0
                )
        );
        const canvas =
            document.getElementById(
                "productChart"
            );


        if (
            canvas &&
            typeof Chart !== "undefined"
        ) {

            destroyChart(
                productChartInstance
            );


            const labels =
                data.map(
                    row =>
                        row.product_name ||
                        row.product ||
                        row.name ||
                        "Unknown"
                );


            const values =
                data.map(
                    row =>
                        Number(
                            row.total_revenue || 0
                        )
                );


            productChartInstance =
                new Chart(
                    canvas,
                    {

                        type: "bar",


                        data: {

                            labels: labels,


                            datasets: [{

                                label:
                                    "Product Revenue",

                                data:
                                    values,

                                backgroundColor:
                                    "#2563eb",

                                borderColor:
                                    "#1d4ed8",

                                borderWidth: 1,

                                borderRadius: 6,

                                maxBarThickness:
                                    45

                            }]

                        },


                        options: {

                            responsive: true,

                            maintainAspectRatio:
                                false,


                            scales: {

                                x: {

                                    grid: {

                                        display:
                                            false

                                    },


                                    ticks: {

                                        maxRotation:
                                            45,

                                        minRotation:
                                            0

                                    }

                                },


                                y: {

                                    beginAtZero:
                                        true,


                                    grid: {

                                        color:
                                            "rgba(0, 0, 0, 0.08)"

                                    },


                                    ticks: {

                                        callback:
                                            function(
                                                value
                                            ) {

                                                return (
                                                    "₹" +
                                                    Number(
                                                        value
                                                    ).toLocaleString(
                                                        "en-IN"
                                                    )
                                                );

                                            }

                                    }

                                }

                            },


                            plugins: {

                                legend: {

                                    display: true

                                },


                                tooltip: {

                                    callbacks: {

                                        label:
                                            function(
                                                context
                                            ) {

                                                return (
                                                    "Revenue: " +
                                                    formatRevenue(
                                                        context.raw
                                                    )
                                                );

                                            }

                                    }

                                }

                            }

                        }

                    }
                );

        }


        return data;

    } catch (error) {

        console.error(
            "Product Sales Error:",
            error
        );


        return [];

    }

}

async function loadStateSales() {

    try {

        showLoading("stateTable");


        const data =
            await getData(
                "/api/state-sales"
            );


        console.log(
            "State Sales:",
            data
        );

        data.sort(
            (a, b) =>
                Number(
                    b.total_revenue || 0
                ) -
                Number(
                    a.total_revenue || 0
                )
        );

        const table =
            document.getElementById(
                "stateTable"
            );


        if (table) {

            table.innerHTML = "";


            data.forEach(row => {

                const tr =
                    document.createElement(
                        "tr"
                    );


                const state =
                    row.state ||
                    row.State ||
                    "Unknown";


                const revenue =
                    Number(
                        row.total_revenue || 0
                    );


                tr.innerHTML = `
                    <td>${state}</td>
                    <td>${formatRevenue(revenue)}</td>
                `;


                table.appendChild(tr);

            });

        }

        const canvas =
            document.getElementById(
                "stateChart"
            );


        if (
            canvas &&
            typeof Chart !== "undefined"
        ) {

            destroyChart(
                stateChartInstance
            );


            const labels =
                data.map(
                    row =>
                        row.state ||
                        row.State ||
                        "Unknown"
                );


            const values =
                data.map(
                    row =>
                        Number(
                            row.total_revenue || 0
                        )
                );


            stateChartInstance =
                new Chart(
                    canvas,
                    {

                        type: "bar",


                        data: {

                            labels: labels,


                            datasets: [{

                                label:
                                    "State Revenue",

                                data:
                                    values,

                                backgroundColor:
                                    "#10b981",

                                borderColor:
                                    "#047857",

                                borderWidth: 1,

                                borderRadius: 6,

                                maxBarThickness:
                                    35

                            }]

                        },


                        options: {

                            indexAxis: "y",

                            responsive: true,

                            maintainAspectRatio:
                                false,


                            scales: {

                                x: {

                                    beginAtZero:
                                        true,


                                    grid: {

                                        color:
                                            "rgba(0, 0, 0, 0.08)"

                                    },


                                    ticks: {

                                        callback:
                                            function(
                                                value
                                            ) {

                                                return (
                                                    "₹" +
                                                    Number(
                                                        value
                                                    ).toLocaleString(
                                                        "en-IN"
                                                    )
                                                );

                                            }

                                    }

                                },


                                y: {

                                    grid: {

                                        display:
                                            false

                                    }

                                }

                            },


                            plugins: {

                                legend: {

                                    display: true

                                },


                                tooltip: {

                                    callbacks: {

                                        label:
                                            function(
                                                context
                                            ) {

                                                return (
                                                    "Revenue: " +
                                                    formatRevenue(
                                                        context.raw
                                                    )
                                                );

                                            }

                                    }

                                }

                            }

                        }

                    }
                );

        }


        return data;

    } catch (error) {

        console.error(
            "State Sales Error:",
            error
        );


        showTableError(
            "stateTable",
            "Unable to load state sales"
        );


        return [];

    }

}

async function loadCitySales() {

    try {

        showLoading("cityTable");


        const data =
            await getData(
                "/api/city-sales"
            );


        console.log(
            "City Sales:",
            data
        );

        data.sort(
            (a, b) =>
                Number(
                    b.total_revenue || 0
                ) -
                Number(
                    a.total_revenue || 0
                )
        );

        const table =
            document.getElementById(
                "cityTable"
            );


        if (table) {

            table.innerHTML = "";


            data.forEach(row => {

                const tr =
                    document.createElement(
                        "tr"
                    );


                const city =
                    row.city ||
                    row.city_name ||
                    row.City ||
                    "Unknown";


                const revenue =
                    Number(
                        row.total_revenue || 0
                    );


                tr.innerHTML = `
                    <td>${city}</td>
                    <td>${formatRevenue(revenue)}</td>
                `;


                table.appendChild(tr);

            });

        }

        const canvas =
            document.getElementById(
                "cityChart"
            );


        if (
            canvas &&
            typeof Chart !== "undefined"
        ) {

            destroyChart(
                cityChartInstance
            );


            const labels =
                data.map(
                    row =>
                        row.city ||
                        row.city_name ||
                        row.City ||
                        "Unknown"
                );


            const values =
                data.map(
                    row =>
                        Number(
                            row.total_revenue || 0
                        )
                );


            cityChartInstance =
                new Chart(
                    canvas,
                    {

                        type: "bar",


                        data: {

                            labels: labels,


                            datasets: [{

                                label:
                                    "City Revenue",

                                data:
                                    values,

                                backgroundColor:
                                    "#8b5cf6",

                                borderColor:
                                    "#6d28d9",

                                borderWidth: 1,

                                borderRadius: 6,

                                maxBarThickness:
                                    40

                            }]

                        },


                        options: {

                            responsive: true,

                            maintainAspectRatio:
                                false,


                            scales: {

                                x: {

                                    grid: {

                                        display:
                                            false

                                    },


                                    ticks: {

                                        maxRotation:
                                            45,

                                        minRotation:
                                            0

                                    }

                                },


                                y: {

                                    beginAtZero:
                                        true,


                                    grid: {

                                        color:
                                            "rgba(0, 0, 0, 0.08)"

                                    },


                                    ticks: {

                                        callback:
                                            function(
                                                value
                                            ) {

                                                return (
                                                    "₹" +
                                                    Number(
                                                        value
                                                    ).toLocaleString(
                                                        "en-IN"
                                                    )
                                                );

                                            }

                                    }

                                }

                            },


                            plugins: {

                                legend: {

                                    display: true

                                },


                                tooltip: {

                                    callbacks: {

                                        label:
                                            function(
                                                context
                                            ) {

                                                return (
                                                    "Revenue: " +
                                                    formatRevenue(
                                                        context.raw
                                                    )
                                                );

                                            }

                                    }

                                }

                            }

                        }

                    }
                );

        }


        return data;

    } catch (error) {

        console.error(
            "City Sales Error:",
            error
        );


        showTableError(
            "cityTable",
            "Unable to load city sales"
        );


        return [];

    }

}

async function loadCustomerSales() {

    try {

        showLoading(
            "customerTable"
        );


        const data =
            await getData(
                "/api/customer-sales"
            );


        console.log(
            "Customer Sales:",
            data
        );

        data.sort(
            (a, b) =>
                Number(
                    b.total_revenue || 0
                ) -
                Number(
                    a.total_revenue || 0
                )
        );


        
        
        const table =
            document.getElementById(
                "customerTable"
            );


        if (!table) {

            return data;

        }


        table.innerHTML = "";


        // Show top 10 customers

        data.slice(0, 10)
            .forEach(row => {

                const tr =
                    document.createElement(
                        "tr"
                    );


                const customer =
                    row.customer_name ||
                    row.customer ||
                    row.name ||
                    row.customer_id ||
                    "Unknown";


                const revenue =
                    Number(
                        row.total_revenue ||
                        row.total_sales ||
                        row.sales ||
                        0
                    );


                tr.innerHTML = `
                    <td>${customer}</td>
                    <td>${formatRevenue(revenue)}</td>
                `;


                table.appendChild(tr);

            });


        return data;

    } catch (error) {

        console.error(
            "Customer Sales Error:",
            error
        );


        showTableError(
            "customerTable",
            "Unable to load customer data"
        );


        return [];

    }

}

function updateDashboardStats(

    categoryData,

    productData,

    customerData

) {

    const totalRevenue =
        categoryData.reduce(

            (total, row) => {

                return (
                    total +
                    Number(
                        row.total_revenue || 0
                    )
                );

            },

            0

        );


    const revenueElement =
        document.getElementById(
            "totalRevenue"
        );


    if (revenueElement) {

        revenueElement.textContent =
            formatRevenue(
                totalRevenue
            );

    }

    const productsElement =
        document.getElementById(
            "totalProducts"
        );


    if (productsElement) {

        productsElement.textContent =
            formatNumber(
                productData.length
            );

    }

    const customersElement =
        document.getElementById(
            "totalCustomers"
        );


    if (customersElement) {

        customersElement.textContent =
            formatNumber(
                customerData.length
            );

    }


    const totalOrders =
        customerData.reduce(

            (total, row) => {

                return (
                    total +
                    Number(
                        row.number_of_orders || 0
                    )
                );

            },

            0

        );


    const ordersElement =
        document.getElementById(
            "totalOrders"
        );


    if (ordersElement) {

        ordersElement.textContent =
            formatNumber(
                totalOrders
            );

    }


    console.log(
        "=========================================="
    );

    console.log(
        "E-COMMERCE DASHBOARD STATISTICS"
    );

    console.log(
        "=========================================="
    );

    console.log(
        "Total Revenue:",
        formatRevenue(
            totalRevenue
        )
    );

    console.log(
        "Total Orders:",
        totalOrders
    );

    console.log(
        "Total Products:",
        productData.length
    );

    console.log(
        "Total Customers:",
        customerData.length
    );

    console.log(
        "=========================================="
    );

}

async function checkBackendConnection() {

    const statusElement =
        document.getElementById(
            "backendStatus"
        );


    try {

        await getData("/");


        console.log(
            "Backend connected successfully."
        );


        if (statusElement) {

            statusElement.textContent =
                "● Backend Connected";


            statusElement.classList.add(
                "connected"
            );


            statusElement.classList.remove(
                "disconnected"
            );

        }


        return true;

    } catch (error) {

        console.error(
            "Backend connection failed:",
            error
        );


        if (statusElement) {

            statusElement.textContent =
                "● Backend Disconnected";


            statusElement.classList.remove(
                "connected"
            );


            statusElement.classList.add(
                "disconnected"
            );

        }


        return false;

    }

}

function setupNavigation() {

    const navigationLinks =
        document.querySelectorAll(
            ".sidebar a[href^='#']"
        );


    navigationLinks.forEach(
        link => {

            link.addEventListener(
                "click",
                function(event) {

                    const targetId =
                        this.getAttribute(
                            "href"
                        );


                    if (
                        !targetId ||
                        targetId === "#"
                    ) {

                        return;

                    }


                    const target =
                        document.querySelector(
                            targetId
                        );


                    if (target) {

                        event.preventDefault();


                        target.scrollIntoView({

                            behavior:
                                "smooth",

                            block:
                                "start"

                        });


                        navigationLinks.forEach(
                            item =>
                                item.classList.remove(
                                    "active"
                                )
                        );


                        this.classList.add(
                            "active"
                        );


                        history.replaceState(
                            null,
                            "",
                            targetId
                        );

                    }

                }
            );

        }
    );

}


function setupScrollNavigation() {

    const navigationLinks =
        document.querySelectorAll(
            ".sidebar a[href^='#']"
        );


    const sections =
        document.querySelectorAll(
            "section[id]"
        );


    if (!sections.length) {

        return;

    }


    window.addEventListener(
        "scroll",
        function() {

            let currentSection =
                "";


            sections.forEach(
                section => {

                    const sectionTop =
                        section.offsetTop;


                    if (
                        window.scrollY >=
                        sectionTop - 180
                    ) {

                        currentSection =
                            section.getAttribute(
                                "id"
                            );

                    }

                }
            );


            if (currentSection) {

                navigationLinks.forEach(
                    link => {

                        link.classList.remove(
                            "active"
                        );


                        if (
                            link.getAttribute(
                                "href"
                            ) ===
                            "#" +
                            currentSection
                        ) {

                            link.classList.add(
                                "active"
                            );

                        }

                    }
                );

            }

        }
    );

}

function setupRefreshButton() {

    const refreshButton =
        document.getElementById(
            "refreshDashboard"
        );


    if (!refreshButton) {

        return;

    }


    refreshButton.addEventListener(
        "click",
        async function() {

            refreshButton.disabled =
                true;


            refreshButton.textContent =
                "⏳ Refreshing...";


            try {

                await loadDashboard();

            } catch (error) {

                console.error(
                    "Refresh Error:",
                    error
                );

            } finally {

                refreshButton.disabled =
                    false;


                refreshButton.textContent =
                    "🔄 Refresh";

            }

        }
    );

}


function setupChartResize() {

    window.addEventListener(
        "resize",
        function() {

            if (
                categoryChartInstance
            ) {

                categoryChartInstance
                    .resize();

            }


            if (
                monthlyChartInstance
            ) {

                monthlyChartInstance
                    .resize();

            }


            if (
                productChartInstance
            ) {

                productChartInstance
                    .resize();

            }


            if (
                stateChartInstance
            ) {

                stateChartInstance
                    .resize();

            }


            if (
                cityChartInstance
            ) {

                cityChartInstance
                    .resize();

            }

        }
    );

}

async function loadDashboard() {

    console.log(
        "Loading E-Commerce Analytics Dashboard..."
    );


    const backendConnected =
        await checkBackendConnection();


    if (!backendConnected) {

        console.error(
            "Dashboard stopped because backend is unavailable."
        );


        return;

    }

    const categoryData =
        await loadCategorySales();


    
    await loadMonthlySales();

    const productData =
        await loadProductSales();

    await loadStateSales();

    const customerData =
        await loadCustomerSales();

    await loadCitySales();
    updateDashboardStats(

        categoryData,

        productData,

        customerData

    );

    console.log(
        "Dashboard loaded successfully."
    );

}

document.addEventListener(
    "DOMContentLoaded",
    function() {

        console.log(
            "=========================================="
        );

        console.log(
            "E-Commerce Analytics Frontend Started"
        );

        console.log(
            "=========================================="
        );


        // Sidebar

        setupNavigation();


        // Scroll navigation

        setupScrollNavigation();


        // Refresh button

        setupRefreshButton();


        // Chart resize

        setupChartResize();


        // Load dashboard

        loadDashboard();

    }
);