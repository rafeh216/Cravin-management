// Client/src/pages/ReportsPage.jsx
import React, { useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const ReportsPage = () => {
    const { user } = useAuth();
    const [filters, setFilters] = useState({ startDate: '', endDate: '' });
    const [reportData, setReportData] = useState(null);

    const handleGenerate = async () => {
        try {
            const response = await axios.get('https://cravin-management-1.onrender.com/api/reports/generate', {
                params: filters,
                headers: { username: user.username, password: user.password }
            });
            setReportData(response.data);
        } catch (err) {
            alert("Error generating report");
        }
    };

    return (
        <div style={{ padding: '20px' }}>
            <h3>Financial Reports</h3>
            <div style={{ marginBottom: '20px', display: 'flex', gap: '10px' }}>
                <input type="date" onChange={(e) => setFilters({ ...filters, startDate: e.target.value })} />
                <input type="date" onChange={(e) => setFilters({ ...filters, endDate: e.target.value })} />
                <button onClick={handleGenerate} style={styles.button}>Generate Report</button>
            </div>

            {reportData && (
                <div style={styles.reportContainer}>
                    <div style={styles.summaryBox}>
                        <p><strong>Total Sales:</strong> ${reportData.summary.totalSales}</p>
                        <p><strong>Total Expenses:</strong> ${reportData.summary.totalExpenses}</p>
                        <p><strong>Period Net Profit:</strong> ${reportData.summary.netProfit}</p>
                    </div>

                    <h4>Expense Breakdown</h4>
                    <table style={styles.table}>
                        <thead>
                            <tr><th>Date</th><th>Name</th><th>Category</th><th>Amount</th><th>Staff</th></tr>
                        </thead>
                        <tbody>
                            {reportData.details.expenses.map((exp, i) => (
                                <tr key={i}>
                                    <td>{exp.businessDate}</td>
                                    <td>{exp.expenseName}</td>
                                    <td>{exp.category}</td>
                                    <td>${exp.amount}</td>
                                    <td>{exp.recordedBy}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};

const styles = {
    button: { padding: '5px 15px', backgroundColor: '#333', color: '#fff', cursor: 'pointer' },
    table: { width: '100%', borderCollapse: 'collapse', marginTop: '10px' },
    reportContainer: { marginTop: '20px', borderTop: '2px solid #eee', paddingTop: '20px' },
    summaryBox: { display: 'flex', gap: '40px', backgroundColor: '#f9f9f9', padding: '15px', borderRadius: '8px' }
};

export default ReportsPage;