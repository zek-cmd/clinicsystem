<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Patient Report - Print</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: Arial, sans-serif; padding: 20px; color: #333; }
        .header { text-align: center; margin-bottom: 20px; border-bottom: 2px solid #0d9488; padding-bottom: 15px; }
        .header h1 { color: #0d9488; font-size: 24px; margin-bottom: 5px; }
        .header p { color: #666; font-size: 14px; }
        .info { margin-bottom: 20px; }
        .info p { margin-bottom: 5px; font-size: 14px; }
        table { width: 100%; border-collapse: collapse; margin-top: 15px; font-size: 10px; }
        th { background: #0d9488; color: white; padding: 6px 6px; text-align: left; font-size: 10px; }
        td { padding: 5px 6px; border-bottom: 1px solid #ddd; word-break: break-word; }
        tr:nth-child(even) { background: #f9fafb; }
        .footer { margin-top: 20px; text-align: center; font-size: 11px; color: #999; border-top: 1px solid #ddd; padding-top: 10px; }
        @media print {
            body { padding: 0; }
            .no-print { display: none; }
            table { font-size: 9px; }
            th, td { padding: 4px 5px; }
        }
    </style>
</head>
<body>
    <div class="no-print" style="margin-bottom: 15px;">
        <button onclick="window.print()" style="padding: 8px 16px; background: #0d9488; color: white; border: none; border-radius: 5px; cursor: pointer; font-size: 14px;">🖨️ Print Report</button>
        <button onclick="window.close()" style="padding: 8px 16px; background: #6b7280; color: white; border: none; border-radius: 5px; cursor: pointer; font-size: 14px; margin-left: 10px;">Close</button>
    </div>

    <div class="header">
        <h1>🏥 Student Demography Information</h1>
        <p>Clinic Patient Record System - Patient Report</p>
    </div>

    <div class="info">
        <?php date_default_timezone_set('Asia/Manila'); ?>
        <p><strong>Date Generated:</strong> <?php echo date('m/d/Y g:i A'); ?></p>
        <p><strong>Report Type:</strong> <?php echo $week ? 'Weekly Report (Week ' . $week . ')' : 'All Patients'; ?></p>
        <p><strong>Total Records:</strong> <?php echo $patients->num_rows; ?></p>
    </div>

    <table>
        <thead>
            <tr>
                <th>No.</th>
                <th>Student No.</th>
                <th>Full Name</th>
                <th>Age</th>
                <th>Gender</th>
                <th>Contact No.</th>
                <th>Address</th>
                <th>Guardian</th>
                <th>Section/Course</th>
                <th>Health Condition</th>
                <th>Remarks</th>
                <th>Date Added</th>
            </tr>
        </thead>
        <tbody>
            <?php $count = 1; while ($row = $patients->fetch_assoc()): 
                $formattedDate = date('m/d/Y g:i A', strtotime($row['created_at']));
            ?>
            <tr>
                <td><?php echo $count++; ?></td>
                <td><?php echo htmlspecialchars($row['student_no']); ?></td>
                <td><?php echo htmlspecialchars($row['full_name']); ?></td>
                <td><?php echo $row['age']; ?></td>
                <td><?php echo $row['gender']; ?></td>
                <td><?php echo htmlspecialchars($row['contact_no']); ?></td>
                <td><?php echo htmlspecialchars($row['address']); ?></td>
                <td><?php echo htmlspecialchars($row['guardian_name']); ?></td>
                <td><?php echo htmlspecialchars($row['section_course']); ?></td>
                <td><?php echo htmlspecialchars($row['health_condition']); ?></td>
                <td><?php echo htmlspecialchars($row['remarks']); ?></td>
                <td><?php echo $formattedDate; ?></td>
            </tr>
            <?php endwhile; ?>
        </tbody>
    </table>

    <div class="footer">
        <p>This report was generated automatically by the Clinic Patient Record System.</p>
    </div>
</body>
</html>