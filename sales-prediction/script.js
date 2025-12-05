document.addEventListener('DOMContentLoaded', () => {
    const analyzeBtn = document.getElementById('analyzeBtn');
    const csvDataTextArea = document.getElementById('csvData');
    const resultsDiv = document.getElementById('results');
    const chartCanvas = document.getElementById('regressionChart');
    let chart;

    analyzeBtn.addEventListener('click', () => {
        const data = parseCSV(csvDataTextArea.value);
        if (data.length < 2) {
            alert('최소 2개 이상의 데이터 포인트가 필요합니다.');
            return;
        }

        const { x, y } = separateData(data);
        const regressionResult = linearRegression(x, y);

        displayResults(regressionResult);
        drawChart(x, y, regressionResult);
    });

    function parseCSV(csvString) {
        const rows = csvString.trim().split('\n');
        return rows.map(row => {
            const [val1, val2] = row.split(',').map(Number);
            return { x: val1, y: val2 };
        }).filter(point => !isNaN(point.x) && !isNaN(point.y));
    }

    function separateData(data) {
        const x = data.map(p => p.x);
        const y = data.map(p => p.y);
        return { x, y };
    }

    function linearRegression(x, y) {
        const n = x.length;
        const sumX = x.reduce((a, b) => a + b, 0);
        const sumY = y.reduce((a, b) => a + b, 0);
        const sumXY = x.reduce((sum, val, i) => sum + val * y[i], 0);
        const sumXX = x.reduce((sum, val) => sum + val * val, 0);

        const m = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
        const b = (sumY - m * sumX) / n;

        const yMean = sumY / n;
        const ssTotal = y.reduce((sum, val) => sum + (val - yMean) ** 2, 0);
        const ssResidual = y.reduce((sum, val, i) => sum + (val - (m * x[i] + b)) ** 2, 0);
        const r2 = 1 - (ssResidual / ssTotal);

        return { m, b, r2 };
    }

    function displayResults({ m, b, r2 }) {
        resultsDiv.innerHTML = `
            <p>회귀식: y = ${m.toFixed(4)}x + ${b.toFixed(4)}</p>
            <p>결정계수 (R²): ${r2.toFixed(4)}</p>
        `;
    }

    function drawChart(x, y, { m, b }) {
        if (chart) {
            chart.destroy();
        }

        // Combine x and y into points for sorting
        const points = x.map((val, i) => ({ x: val, y: y[i] }));
        // Sort points by x value to ensure the line is drawn correctly
        points.sort((a, b) => a.x - b.x);

        const sortedX = points.map(p => p.x);
        const regressionLine = sortedX.map(val => m * val + b);

        chart = new Chart(chartCanvas.getContext('2d'), {
            type: 'scatter',
            data: {
                datasets: [{
                    label: '데이터 포인트',
                    data: points, // Use the sorted points for the scatter plot
                    backgroundColor: 'rgba(75, 192, 192, 0.6)'
                }, {
                    label: '회귀선',
                    data: sortedX.map((val, i) => ({ x: val, y: regressionLine[i] })),
                    type: 'line',
                    borderColor: 'rgba(255, 99, 132, 1)',
                    fill: false,
                    pointRadius: 0
                }]
            },
            options: {
                scales: {
                    x: {
                        type: 'linear',
                        position: 'bottom',
                        title: {
                            display: true,
                            text: '독립 변수 (X)'
                        }
                    },
                    y: {
                        title: {
                            display: true,
                            text: '종속 변수 (Y)'
                        }
                    }
                }
            }
        });
    }
});
