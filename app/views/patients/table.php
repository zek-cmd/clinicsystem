<!-- Selection Action Bar -->
<div id="selection-bar" class="hidden mb-4 bg-teal-100 dark:bg-teal-900 border border-teal-300 dark:border-teal-700 rounded-lg px-4 py-3 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
    <div class="flex items-center gap-2">
        <svg class="w-5 h-5 text-teal-700 dark:text-teal-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"></path>
        </svg>
        <span class="text-sm font-medium text-teal-800 dark:text-teal-200">
            <span id="selected-count">0</span> record(s) selected
        </span>
    </div>
    <div class="flex gap-2">
        <button id="bulk-delete-btn" class="px-4 py-2 bg-red-600 hover:bg-red-700 dark:bg-red-700 dark:hover:bg-red-600 text-white text-sm font-medium rounded-lg transition-colors duration-200 inline-flex items-center gap-1">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
            </svg>
            Delete Selected
        </button>
        <button id="clear-all-btn" class="px-4 py-2 bg-gray-600 hover:bg-gray-700 dark:bg-gray-500 dark:hover:bg-gray-600 text-white text-sm font-medium rounded-lg transition-colors duration-200 inline-flex items-center gap-1">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
            </svg>
            Clear All Records
        </button>
    </div>
</div>

<!-- Desktop Table -->
<div class="hidden md:block overflow-x-auto">
    <table id="patients-table" class="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
        <thead>
            <tr class="bg-teal-600 dark:bg-teal-700">
                <th class="px-3 py-3 text-center text-xs font-medium text-white uppercase tracking-wider w-12">
                    <input type="checkbox" id="select-all" class="rounded border-gray-300 dark:border-gray-400 text-teal-600 focus:ring-teal-500 dark:focus:ring-teal-400 bg-white dark:bg-gray-200 cursor-pointer w-4 h-4">
                </th>
                <th class="px-3 py-3 text-left text-xs font-medium text-white uppercase tracking-wider whitespace-nowrap">No.</th>
                <th class="px-3 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">Patient Info</th>
                <th class="px-3 py-3 text-left text-xs font-medium text-white uppercase tracking-wider whitespace-nowrap">Section/Course</th>
                <th class="px-3 py-3 text-left text-xs font-medium text-white uppercase tracking-wider whitespace-nowrap">Contact No.</th>
                <th class="px-3 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">Health Condition</th>
                <th class="px-3 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">Remarks</th>
                <th class="px-3 py-3 text-left text-xs font-medium text-white uppercase tracking-wider whitespace-nowrap">Date Added</th>
                <th class="px-3 py-3 text-left text-xs font-medium text-white uppercase tracking-wider whitespace-nowrap">Actions</th>
            </tr>
        </thead>
        <tbody class="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
            <?php 
            $count = 1;
            if ($patients && $patients->num_rows > 0):
                while ($row = $patients->fetch_assoc()): 
                    $formattedDate = date('m/d/Y g:i A', strtotime($row['created_at']));
            ?>
            <tr class="hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors duration-150" data-id="<?php echo $row['id']; ?>">
                <td class="px-3 py-4 text-center">
                    <input type="checkbox" class="select-item rounded border-gray-300 dark:border-gray-600 text-teal-600 focus:ring-teal-500 dark:focus:ring-teal-400 bg-white dark:bg-gray-200 cursor-pointer w-4 h-4" data-id="<?php echo $row['id']; ?>">
                </td>
                <td class="px-3 py-4 text-sm text-gray-900 dark:text-gray-100 font-medium"><?php echo $count++; ?></td>
                <td class="px-3 py-4">
                    <div class="text-sm font-semibold text-gray-900 dark:text-gray-100"><?php echo htmlspecialchars($row['full_name']); ?></div>
                    <div class="text-xs text-gray-600 dark:text-gray-400 mt-1 space-y-0.5">
                        <div>Patient No: <?php echo htmlspecialchars($row['student_no']); ?></div>
                        <div>Age: <?php echo htmlspecialchars($row['age']); ?> | Gender: <?php echo htmlspecialchars($row['gender']); ?></div>
                        <div>Guardian: <?php echo htmlspecialchars($row['guardian_name']); ?></div>
                        <div class="truncate max-w-xs">Address: <?php echo htmlspecialchars($row['address']); ?></div>
                    </div>
                </td>
                <td class="px-3 py-4 text-sm text-gray-900 dark:text-gray-100 font-medium whitespace-nowrap"><?php echo htmlspecialchars($row['section_course']); ?></td>
                <td class="px-3 py-4 text-sm text-gray-900 dark:text-gray-100 whitespace-nowrap"><?php echo htmlspecialchars($row['contact_no']); ?></td>
                <td class="px-3 py-4 text-sm text-gray-900 dark:text-gray-100 max-w-xs"><?php echo nl2br(htmlspecialchars($row['health_condition'])); ?></td>
                <td class="px-3 py-4 text-sm text-gray-900 dark:text-gray-100 max-w-xs"><?php echo nl2br(htmlspecialchars($row['remarks'])); ?></td>
                <td class="px-3 py-4 text-sm text-gray-700 dark:text-gray-300 whitespace-nowrap"><?php echo $formattedDate; ?></td>
                <td class="px-3 py-4">
                    <div class="flex items-center gap-2">
                        <button onclick="ModalManager.open('edit', <?php echo $row['id']; ?>)" class="inline-flex items-center justify-center px-2.5 py-1.5 bg-yellow-500 hover:bg-yellow-600 dark:bg-yellow-600 dark:hover:bg-yellow-500 text-white text-xs font-medium rounded-lg transition-colors duration-200 whitespace-nowrap">Edit</button>
                        <a href="<?php echo $baseUrl; ?>patient/delete/<?php echo $row['id']; ?>" class="delete-btn inline-flex items-center justify-center px-2.5 py-1.5 bg-red-500 hover:bg-red-600 dark:bg-red-600 dark:hover:bg-red-500 text-white text-xs font-medium rounded-lg transition-colors duration-200 whitespace-nowrap">Delete</a>
                    </div>
                </td>
            </tr>
            <?php endwhile; endif; ?>
        </tbody>
    </table>
    <?php if (!$patients || $patients->num_rows == 0): ?>
    <div class="hidden md:flex flex-col items-center py-10 text-gray-500 dark:text-gray-400 bg-white dark:bg-gray-800">
        <svg class="w-12 h-12 text-gray-400 dark:text-gray-500 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"></path>
        </svg>
        <p class="text-lg font-medium">No patient records found</p>
        <p class="text-sm mt-1">Click "Add Patient" button to create a new record.</p>
    </div>
    <?php endif; ?>
</div>

<!-- Mobile Cards -->
<div class="md:hidden space-y-4">
    <?php 
    if ($patients && $patients->num_rows > 0):
        $patients->data_seek(0);
        $count = 1;
        while ($row = $patients->fetch_assoc()): 
            $formattedDate = date('m/d/Y g:i A', strtotime($row['created_at']));
    ?>
    <div class="bg-white dark:bg-gray-800 rounded-lg shadow border border-gray-200 dark:border-gray-700 p-4" data-id="<?php echo $row['id']; ?>">
        <div class="flex items-start justify-between mb-3">
            <div class="flex items-center gap-2">
                <input type="checkbox" class="select-item rounded border-gray-300 dark:border-gray-600 text-teal-600 focus:ring-teal-500 dark:focus:ring-teal-400 bg-white dark:bg-gray-200 cursor-pointer w-4 h-4" data-id="<?php echo $row['id']; ?>">
                <span class="text-sm font-bold text-gray-900 dark:text-gray-100">#<?php echo $count++; ?></span>
            </div>
            <div class="flex items-center gap-2">
                <button onclick="ModalManager.open('edit', <?php echo $row['id']; ?>)" class="px-2.5 py-1.5 bg-yellow-500 hover:bg-yellow-600 dark:bg-yellow-600 dark:hover:bg-yellow-500 text-white text-xs font-medium rounded-lg transition-colors duration-200">Edit</button>
                <a href="<?php echo $baseUrl; ?>patient/delete/<?php echo $row['id']; ?>" class="delete-btn px-2.5 py-1.5 bg-red-500 hover:bg-red-600 dark:bg-red-600 dark:hover:bg-red-500 text-white text-xs font-medium rounded-lg transition-colors duration-200">Delete</a>
            </div>
        </div>
        <div class="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-2"><?php echo htmlspecialchars($row['full_name']); ?></div>
        <div class="grid grid-cols-2 gap-2 text-xs">
            <div><span class="text-gray-500 dark:text-gray-400">Patient No:</span> <span class="text-gray-700 dark:text-gray-300"><?php echo htmlspecialchars($row['student_no']); ?></span></div>
            <div><span class="text-gray-500 dark:text-gray-400">Age/Gender:</span> <span class="text-gray-700 dark:text-gray-300"><?php echo htmlspecialchars($row['age']); ?> / <?php echo htmlspecialchars($row['gender']); ?></span></div>
            <div><span class="text-gray-500 dark:text-gray-400">Contact:</span> <span class="text-gray-700 dark:text-gray-300"><?php echo htmlspecialchars($row['contact_no']); ?></span></div>
            <div><span class="text-gray-500 dark:text-gray-400">Section/Course:</span> <span class="text-gray-700 dark:text-gray-300 font-medium"><?php echo htmlspecialchars($row['section_course']); ?></span></div>
            <div class="col-span-2"><span class="text-gray-500 dark:text-gray-400">Guardian:</span> <span class="text-gray-700 dark:text-gray-300"><?php echo htmlspecialchars($row['guardian_name']); ?></span></div>
            <div class="col-span-2"><span class="text-gray-500 dark:text-gray-400">Address:</span> <span class="text-gray-700 dark:text-gray-300"><?php echo htmlspecialchars($row['address']); ?></span></div>
            <div class="col-span-2"><span class="text-gray-500 dark:text-gray-400">Condition:</span> <span class="text-gray-700 dark:text-gray-300"><?php echo htmlspecialchars($row['health_condition']); ?></span></div>
            <div class="col-span-2"><span class="text-gray-500 dark:text-gray-400">Remarks:</span> <span class="text-gray-700 dark:text-gray-300"><?php echo htmlspecialchars($row['remarks']); ?></span></div>
            <div class="col-span-2"><span class="text-gray-500 dark:text-gray-400">Date:</span> <span class="text-gray-700 dark:text-gray-300"><?php echo $formattedDate; ?></span></div>
        </div>
    </div>
    <?php 
        endwhile;
    else:
    ?>
    <div class="flex flex-col items-center py-10 text-gray-500 dark:text-gray-400 bg-white dark:bg-gray-800 rounded-lg">
        <svg class="w-12 h-12 text-gray-400 dark:text-gray-500 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"></path>
        </svg>
        <p class="text-lg font-medium">No patient records found</p>
        <p class="text-sm mt-1">Click "Add Patient" button to create a new record.</p>
    </div>
    <?php endif; ?>
</div>