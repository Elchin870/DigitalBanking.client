import { useEffect, useState } from "react";
import { Box, Typography, Paper, Button, CircularProgress } from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import * as XLSX from "xlsx";

const API_URL = "https://localhost:7021/api/Admin";

const AdminPage = () => {
    const [users, setUsers] = useState([]);
    const [transactions, setTransactions] = useState([]);
    const [loadingUsers, setLoadingUsers] = useState(true);
    const [loadingTransactions, setLoadingTransactions] = useState(true);

    const token = sessionStorage.getItem("token");

    useEffect(() => {
        fetch(`${API_URL}/get-all-users`, {
            headers: { Authorization: `Bearer ${token}` }
        })
            .then((res) => res.json())
            .then((data) => {
                setUsers(data);
                setLoadingUsers(false);
            });

        fetch(`${API_URL}/get-all-transactions`, {
            headers: { Authorization: `Bearer ${token}` }
        })
            .then((res) => res.json())
            .then((data) => {
                setTransactions(data);
                setLoadingTransactions(false);
            });
    }, [token]);

    const exportToExcel = (data, fileName) => {
        const ws = XLSX.utils.json_to_sheet(data);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Data");
        XLSX.writeFile(wb, `${fileName}.xlsx`);
    };

    const exportToPDF = (data, fileName) => {
        if (!data || data.length === 0) return;

        const doc = new jsPDF();
        const columns = Object.keys(data[0]);
        const rows = data.map(row => columns.map(col => row[col]));

        doc.text(fileName.toUpperCase(), 14, 10);

        autoTable(doc, {
            head: [columns],
            body: rows,
            startY: 20
        });

        doc.save(`${fileName}.pdf`);
    };

    const userColumns = [
        { field: "id", headerName: "ID", width: 120 },
        { field: "firstname", headerName: "Firstname", width: 150 },
        { field: "lastname", headerName: "Lastname", width: 150 },
        { field: "userName", headerName: "Username", width: 150 },
        { field: "email", headerName: "Email", width: 200 },
        { field: "age", headerName: "Age", width: 90 },
        { field: "address", headerName: "Address", width: 200 }
    ];

    const transactionColumns = [
        { field: "transactionId", headerName: "ID", width: 90 },

        {
            field: "fromCard",
            headerName: "From Card",
            width: 160,
            renderCell: (params) =>
                params.row.type === 2 ? "deposit" : params.value
        },
        {
            field: "toCard",
            headerName: "To Card",
            width: 160,
            renderCell: (params) =>
                params.row.type === 2 ? "deposit" : params.value
        },

        { field: "fromAccountId", headerName: "From Account ID", width: 150 },
        { field: "toAccountId", headerName: "To Account ID", width: 150 },

        { field: "amount", headerName: "Amount", width: 120 },
        { field: "type", headerName: "Type", width: 120 },

        {
            field: "executionTime",
            headerName: "Execution Time",
            width: 200,
            renderCell: (params) => new Date(params.value).toLocaleString()
        }
    ];


    return (
        <Box sx={{ p: 3 }}>
            <Typography variant="h4" fontWeight={700} mb={3}>
                Admin Dashboard
            </Typography>

            <Paper sx={{ p: 2, mb: 4 }}>
                <Box display="flex" justifyContent="space-between" mb={2}>
                    <Typography variant="h6">Users</Typography>
                    <Box>
                        <Button sx={{ mr: 1 }} variant="contained" onClick={() => exportToPDF(users, "users")}>
                            PDF
                        </Button>
                        <Button variant="outlined" onClick={() => exportToExcel(users, "users")}>
                            Excel
                        </Button>
                    </Box>
                </Box>

                {loadingUsers ? (
                    <CircularProgress />
                ) : (
                    <DataGrid
                        rows={users}
                        columns={userColumns}
                        autoHeight
                        pageSizeOptions={[15, 30, 50]}
                        initialState={{
                            pagination: { paginationModel: { pageSize: 15, page: 0 } }
                        }}
                    />
                )}
            </Paper>

            <Paper sx={{ p: 2 }}>
                <Box display="flex" justifyContent="space-between" mb={2}>
                    <Typography variant="h6">Transactions</Typography>
                    <Box>
                        <Button sx={{ mr: 1 }} variant="contained" onClick={() => exportToPDF(transactions, "transactions")}>
                            PDF
                        </Button>
                        <Button variant="outlined" onClick={() => exportToExcel(transactions, "transactions")}>
                            Excel
                        </Button>
                    </Box>
                </Box>

                {loadingTransactions ? (
                    <CircularProgress />
                ) : (
                    <DataGrid
                        rows={transactions}
                        columns={transactionColumns}
                        getRowId={(row) => row.transactionId}
                        autoHeight
                        pageSizeOptions={[15, 30, 50]}
                        initialState={{
                            pagination: { paginationModel: { pageSize: 15, page: 0 } }
                        }}
                    />
                )}
            </Paper>
        </Box>
    );
};

export default AdminPage;
