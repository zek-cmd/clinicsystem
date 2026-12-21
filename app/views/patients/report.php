<div class="space-y-6">
    
    <!-- Summary Cards -->
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <?php 
        $totalAllPatients = 0;
        $totalMale = 0;
        $totalFemale = 0;
        $weeklyReportData = [];
        if ($weeklyReport && $weeklyReport->num_rows > 0):
            $weeklyReport->data_seek(0);
            while ($week = $weeklyReport->fetch_assoc()):
                $totalAllPatients += $week['total_patients'];
                $totalMale += $week['male_count'];
                $totalFemale += $week['female_count'];
                $weeklyReportData[] = $week;
            endwhile;
            $weeklyReport->data_seek(0);
        endif;
        
        function getWeekDateRange($yearWeek) {
            $year = substr($yearWeek, 0, 4);
            $week = substr($yearWeek, 4, 2);
            
            $monday = new DateTime();
            $monday->setISODate($year, $week, 1);
            $monday->setTime(0, 0, 0);
            
            $sunday = clone $monday;
            $sunday->modify('+6 days');
            $sunday->setTime(23, 59, 59);
            
            return [
                'start' => $monday->format('m/d/Y'),
                'end' => $sunday->format('m/d/Y')
            ];
        }
        ?>
        
        <div class="bg-white dark:bg-gray-800 rounded-xl shadow border border-gray-200 dark:border-gray-700 p-5">
            <div class="flex items-center justify-between">
                <div>
                    <p class="text-sm text-gray-500 dark:text-gray-400">Total Patients</p>
                    <p class="text-2xl font-bold text-teal-600 dark:text-teal-400"><?php echo $totalAllPatients; ?></p>
                </div>
                <div class="bg-teal-100 dark:bg-teal-800 rounded-lg p-3">
                    <svg class="w-6 h-6 text-teal-600 dark:text-teal-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"></path>
                    </svg>
                </div>
            </div>
        </div>

        

        <div class="bg-white dark:bg-gray-800 rounded-xl shadow border border-gray-200 dark:border-gray-700 p-5">
            <div class="flex items-center justify-between">
                <div>
                    <p class="text-sm text-gray-500 dark:text-gray-400">Avg Patients/Week</p>
                    <p class="text-2xl font-bold text-teal-600 dark:text-teal-400">
                        <?php echo count($weeklyReportData) > 0 ? round($totalAllPatients / count($weeklyReportData), 1) : 0; ?>
                    </p>
                </div>
                <div class="bg-teal-100 dark:bg-teal-800 rounded-lg p-3">
                    <svg class="w-6 h-6 text-teal-600 dark:text-teal-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"></path>
                    </svg>
                </div>
            </div>
        </div>
    </div>

    <!-- Gender Distribution Bar Chart -->
    <div class="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
        <div class="px-6 py-4 bg-teal-600 dark:bg-teal-700 border-b border-teal-500 dark:border-teal-600">
            <h2 class="text-lg font-bold text-white">📊 Gender Distribution</h2>
        </div>
        <div class="p-6">
            <?php 
            $totalGender = $totalMale + $totalFemale;
            $malePercent = $totalGender > 0 ? round(($totalMale / $totalGender) * 100) : 0;
            $femalePercent = $totalGender > 0 ? round(($totalFemale / $totalGender) * 100) : 0;
            ?>
            <div class="space-y-4">
                <div>
                    <div class="flex justify-between mb-1">
                        <span class="text-sm font-medium text-teal-600 dark:text-teal-400">Male (<?php echo $malePercent; ?>%)</span>
                        <span class="text-sm font-medium text-gray-600 dark:text-gray-400"><?php echo $totalMale; ?> patients</span>
                    </div>
                    <div class="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-4">
                        <div class="bg-teal-600 h-4 rounded-full transition-all duration-500" style="width: <?php echo $malePercent; ?>%"></div>
                    </div>
                </div>
                <div>
                    <div class="flex justify-between mb-1">
                        <span class="text-sm font-medium text-teal-600 dark:text-teal-400">Female (<?php echo $femalePercent; ?>%)</span>
                        <span class="text-sm font-medium text-gray-600 dark:text-gray-400"><?php echo $totalFemale; ?> patients</span>
                    </div>
                    <div class="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-4">
                        <div class="bg-teal-600 h-4 rounded-full transition-all duration-500" style="width: <?php echo $femalePercent; ?>%"></div>
                    </div>
                </div>
            </div>
        </div>
    </div>

    <!-- Weekly Breakdown Table -->
    <div class="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
        <div class="px-6 py-4 bg-teal-600 dark:bg-teal-700 border-b border-teal-500 dark:border-teal-600 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <h2 class="text-lg font-bold text-white">📅 Weekly Breakdown</h2>
            <div class="flex gap-2">
                <!-- Export Dropdown -->
                <div class="relative" id="export-dropdown-container">
                    <button id="export-toggle-btn" class="px-3 py-1.5 bg-white hover:bg-gray-100 dark:bg-gray-600 dark:hover:bg-gray-500 text-teal-700 dark:text-white text-xs font-medium rounded-lg transition-colors duration-200 inline-flex items-center gap-1">
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>
                        Export CSV
                        <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path></svg>
                    </button>
                    <div id="export-menu" class="hidden absolute right-0 mt-1 w-72 bg-white dark:bg-gray-700 rounded-lg shadow-lg border border-gray-200 dark:border-gray-600 z-50 max-h-80 overflow-y-auto">
                        <div class="py-1">
                            <button onclick="exportCSV('<?php echo $baseUrl; ?>patient/exportCsv')" class="block w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-600 font-medium">📋 Export All Records</button>
                            <?php if ($weeklyReport && $weeklyReport->num_rows > 0): ?>
                            <div class="border-t border-gray-200 dark:border-gray-600 my-1"></div>
                            <p class="px-4 py-1 text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider font-medium">Export by Week</p>
                            <?php $weeklyReport->data_seek(0); while ($weekOption = $weeklyReport->fetch_assoc()): $optionDateRange = getWeekDateRange($weekOption['year_week']); ?>
                            <button onclick="exportCSV('<?php echo $baseUrl; ?>patient/exportCsv?week=<?php echo $weekOption['year_week']; ?>')" class="block w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-600">📅 <?php echo $optionDateRange['start']; ?> - <?php echo $optionDateRange['end']; ?> <span class="text-xs text-gray-500 dark:text-gray-400">(<?php echo $weekOption['total_patients']; ?> patients)</span></button>
                            <?php endwhile; endif; ?>
                        </div>
                    </div>
                </div>
                <!-- Print Dropdown -->
                <div class="relative" id="print-dropdown-container">
                    <button id="print-toggle-btn" class="px-3 py-1.5 bg-white hover:bg-gray-100 dark:bg-gray-600 dark:hover:bg-gray-500 text-teal-700 dark:text-white text-xs font-medium rounded-lg transition-colors duration-200 inline-flex items-center gap-1">
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"></path></svg>
                        Print
                        <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path></svg>
                    </button>
                    <div id="print-menu" class="hidden absolute right-0 mt-1 w-72 bg-white dark:bg-gray-700 rounded-lg shadow-lg border border-gray-200 dark:border-gray-600 z-50 max-h-80 overflow-y-auto">
                        <div class="py-1">
                            <button onclick="window.open('<?php echo $baseUrl; ?>patient/printReport', '_blank'); document.getElementById('print-menu').classList.add('hidden')" class="block w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-600 font-medium">🖨️ Print All Records</button>
                            <?php if ($weeklyReport && $weeklyReport->num_rows > 0): ?>
                            <div class="border-t border-gray-200 dark:border-gray-600 my-1"></div>
                            <p class="px-4 py-1 text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider font-medium">Print by Week</p>
                            <?php $weeklyReport->data_seek(0); while ($weekOption = $weeklyReport->fetch_assoc()): $optionDateRange = getWeekDateRange($weekOption['year_week']); ?>
                            <button onclick="window.open('<?php echo $baseUrl; ?>patient/printReport?week=<?php echo $weekOption['year_week']; ?>', '_blank'); document.getElementById('print-menu').classList.add('hidden')" class="block w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-600">🖨️ <?php echo $optionDateRange['start']; ?> - <?php echo $optionDateRange['end']; ?> <span class="text-xs text-gray-500 dark:text-gray-400">(<?php echo $weekOption['total_patients']; ?> patients)</span></button>
                            <?php endwhile; endif; ?>
                        </div>
                    </div>
                </div>
            </div>
        </div>
        
        <!-- Desktop Weekly Table -->
        <div class="hidden md:block overflow-x-auto">
            <table class="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                <thead>
                    <tr class="bg-gray-100 dark:bg-gray-700">
                        <th class="px-4 py-3 text-left text-xs font-medium text-gray-700 dark:text-gray-200 uppercase tracking-wider">Week</th>
                        <th class="px-4 py-3 text-left text-xs font-medium text-gray-700 dark:text-gray-200 uppercase tracking-wider">Date Range</th>
                        <th class="px-4 py-3 text-center text-xs font-medium text-gray-700 dark:text-gray-200 uppercase tracking-wider">Total</th>
                        <th class="px-4 py-3 text-center text-xs font-medium text-gray-700 dark:text-gray-200 uppercase tracking-wider">Male</th>
                        <th class="px-4 py-3 text-center text-xs font-medium text-gray-700 dark:text-gray-200 uppercase tracking-wider">Female</th>
                        <th class="px-4 py-3 text-center text-xs font-medium text-gray-700 dark:text-gray-200 uppercase tracking-wider">Avg Age</th>
                        <th class="px-4 py-3 text-center text-xs font-medium text-gray-700 dark:text-gray-200 uppercase tracking-wider">Actions</th>
                    </tr>
                </thead>
                <tbody class="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                    <?php if ($weeklyReport && $weeklyReport->num_rows > 0): 
                        $weekNum = 1; $weeklyReport->data_seek(0);
                        while ($week = $weeklyReport->fetch_assoc()):
                            $dateRange = getWeekDateRange($week['year_week']);
                            $isSelected = $selectedWeek == $week['year_week'];
                    ?>
                    <tr class="hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors duration-150 <?php echo $isSelected ? 'bg-teal-100 dark:bg-teal-800' : ''; ?>">
                        <td class="px-4 py-3 text-sm font-medium text-gray-900 dark:text-gray-100">Week <?php echo $weekNum++; ?></td>
                        <td class="px-4 py-3 text-sm text-gray-600 dark:text-gray-400"><?php echo $dateRange['start']; ?> - <?php echo $dateRange['end']; ?></td>
                        <td class="px-4 py-3 text-sm text-center font-bold text-teal-600 dark:text-teal-400"><?php echo $week['total_patients']; ?></td>
                        <td class="px-4 py-3 text-sm text-center text-teal-600 dark:text-teal-400"><?php echo $week['male_count']; ?></td>
                        <td class="px-4 py-3 text-sm text-center text-teal-600 dark:text-teal-400"><?php echo $week['female_count']; ?></td>
                        <td class="px-4 py-3 text-sm text-center text-gray-900 dark:text-gray-100"><?php echo round($week['avg_age'], 1); ?></td>
                        <td class="px-4 py-3 text-center">
                            <button onclick="loadWeekDetails('<?php echo $week['year_week']; ?>')" class="inline-flex items-center px-2.5 py-1.5 bg-teal-600 hover:bg-teal-700 dark:bg-teal-700 dark:hover:bg-teal-600 text-white text-xs font-medium rounded-lg transition-colors duration-200">View Details</button>
                        </td>
                    </tr>
                    <?php endwhile; endif; ?>
                </tbody>
            </table>
            <?php if (!$weeklyReport || $weeklyReport->num_rows == 0): ?>
            <div class="flex flex-col items-center py-10 text-gray-500 dark:text-gray-400 bg-white dark:bg-gray-800">
                <svg class="w-12 h-12 text-gray-400 dark:text-gray-500 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"></path></svg>
                <p class="text-lg font-medium">No weekly data available</p>
                <p class="text-sm mt-1">Add patient records to generate weekly reports.</p>
            </div>
            <?php endif; ?>
        </div>

        <!-- Mobile Weekly Cards -->
        <div class="md:hidden space-y-3 p-4">
            <?php if ($weeklyReport && $weeklyReport->num_rows > 0): 
                $weekNum = 1; $weeklyReport->data_seek(0);
                while ($week = $weeklyReport->fetch_assoc()):
                    $dateRange = getWeekDateRange($week['year_week']);
                    $isSelected = $selectedWeek == $week['year_week'];
            ?>
            <div class="bg-white dark:bg-gray-800 rounded-lg shadow border <?php echo $isSelected ? 'border-teal-400 dark:border-teal-500 bg-teal-50 dark:bg-teal-900/30' : 'border-gray-200 dark:border-gray-700'; ?> p-4">
                <div class="flex items-center justify-between mb-2">
                    <span class="text-sm font-bold text-gray-900 dark:text-gray-100">Week <?php echo $weekNum++; ?></span>
                    <button onclick="loadWeekDetails('<?php echo $week['year_week']; ?>')" class="px-3 py-1.5 bg-teal-600 hover:bg-teal-700 dark:bg-teal-700 dark:hover:bg-teal-600 text-white text-xs font-medium rounded-lg transition-colors duration-200">View Details</button>
                </div>
                <div class="text-xs text-gray-500 dark:text-gray-400 mb-2"><?php echo $dateRange['start']; ?> - <?php echo $dateRange['end']; ?></div>
                <div class="grid grid-cols-2 gap-2 text-xs">
                    <div class="bg-teal-50 dark:bg-teal-900/30 rounded p-2 text-center">
                        <div class="text-lg font-bold text-teal-600 dark:text-teal-400"><?php echo $week['total_patients']; ?></div>
                        <div class="text-gray-500 dark:text-gray-400">Total</div>
                    </div>
                    <div class="bg-gray-50 dark:bg-gray-700 rounded p-2 text-center">
                        <div class="text-lg font-bold text-gray-700 dark:text-gray-300"><?php echo round($week['avg_age'], 1); ?></div>
                        <div class="text-gray-500 dark:text-gray-400">Avg Age</div>
                    </div>
                    <div class="bg-blue-50 dark:bg-blue-900/30 rounded p-2 text-center">
                        <div class="text-lg font-bold text-blue-600 dark:text-blue-400"><?php echo $week['male_count']; ?></div>
                        <div class="text-gray-500 dark:text-gray-400">Male</div>
                    </div>
                    <div class="bg-pink-50 dark:bg-pink-900/30 rounded p-2 text-center">
                        <div class="text-lg font-bold text-pink-600 dark:text-pink-400"><?php echo $week['female_count']; ?></div>
                        <div class="text-gray-500 dark:text-gray-400">Female</div>
                    </div>
                </div>
            </div>
            <?php endwhile; else: ?>
            <div class="flex flex-col items-center py-10 text-gray-500 dark:text-gray-400 bg-white dark:bg-gray-800 rounded-lg">
                <svg class="w-12 h-12 text-gray-400 dark:text-gray-500 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"></path></svg>
                <p class="text-lg font-medium">No weekly data available</p>
                <p class="text-sm mt-1">Add patient records to generate weekly reports.</p>
            </div>
            <?php endif; ?>
        </div>
    </div>

    <!-- Week Detail Drill-Down -->
    <?php if ($selectedWeek && $weekDetails && $weekDetails->num_rows > 0): 
        $selectedDateRange = getWeekDateRange($selectedWeek);
    ?>
    <div id="week-detail" class="space-y-6">
        
        <!-- Selected Week Info -->
        <div class="bg-teal-100 dark:bg-teal-800 border border-teal-300 dark:border-teal-600 rounded-lg px-4 py-3">
            <p class="text-sm text-teal-800 dark:text-teal-200">
                <strong>Showing details for:</strong> <?php echo $selectedDateRange['start']; ?> - <?php echo $selectedDateRange['end']; ?>
            </p>
        </div>

        <!-- Health Condition Breakdown -->
        <div class="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
            <div class="px-6 py-4 bg-teal-600 dark:bg-teal-700 border-b border-teal-500 dark:border-teal-600 flex items-center justify-between">
                <h2 class="text-lg font-bold text-white">🏥 Health Condition Breakdown</h2>
                <?php if ($conditionSummary && $conditionSummary->num_rows > 10): ?>
                <button onclick="document.getElementById('all-conditions').classList.toggle('hidden'); this.textContent = this.textContent.includes('Show All') ? 'Show Top 10' : 'Show All (' + <?php echo $conditionSummary->num_rows; ?> + ')'" class="text-xs text-white hover:text-teal-100 underline font-medium">Show All (<?php echo $conditionSummary->num_rows; ?>)</button>
                <?php endif; ?>
            </div>
            <div class="p-4">
                <?php
                $conditionSummary->data_seek(0);
                $allConditions = [];
                while ($cond = $conditionSummary->fetch_assoc()) $allConditions[] = $cond;
                $totalConditions = count($allConditions);
                $topConditions = array_slice($allConditions, 0, 10);
                $otherConditions = array_slice($allConditions, 10);
                $otherCount = 0;
                foreach ($otherConditions as $oc) $otherCount += $oc['count'];
                ?>
                <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    <?php foreach ($topConditions as $condition): ?>
                    <div class="border border-teal-300 dark:border-teal-600 rounded-lg p-4">
                        <p class="text-lg font-bold text-teal-600 dark:text-teal-400"><?php echo $condition['count']; ?></p>
                        <p class="text-sm text-gray-700 dark:text-gray-300 truncate" title="<?php echo htmlspecialchars($condition['health_condition']); ?>"><?php echo htmlspecialchars($condition['health_condition']); ?></p>
                    </div>
                    <?php endforeach; ?>
                    <?php if ($otherCount > 0): ?>
                    <div class="border border-gray-300 dark:border-gray-600 rounded-lg p-4">
                        <p class="text-lg font-bold text-gray-600 dark:text-gray-400"><?php echo $otherCount; ?></p>
                        <p class="text-sm text-gray-500 dark:text-gray-400">Others (<?php echo count($otherConditions); ?> more)</p>
                    </div>
                    <?php endif; ?>
                </div>
                <?php if ($totalConditions > 10): ?>
                <div id="all-conditions" class="hidden mt-4 max-h-60 overflow-y-auto border border-gray-200 dark:border-gray-600 rounded-lg">
                    <table class="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                        <thead class="bg-gray-100 dark:bg-gray-700 sticky top-0"><tr><th class="px-4 py-2 text-left text-xs font-medium text-gray-700 dark:text-gray-200">Condition</th><th class="px-4 py-2 text-center text-xs font-medium text-gray-700 dark:text-gray-200">Count</th></tr></thead>
                        <tbody class="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                            <?php foreach ($allConditions as $condition): ?>
                            <tr class="hover:bg-gray-100 dark:hover:bg-gray-700"><td class="px-4 py-2 text-sm text-gray-900 dark:text-gray-100"><?php echo htmlspecialchars($condition['health_condition']); ?></td><td class="px-4 py-2 text-sm text-center font-medium text-teal-600 dark:text-teal-400"><?php echo $condition['count']; ?></td></tr>
                            <?php endforeach; ?>
                        </tbody>
                    </table>
                </div>
                <?php endif; ?>
            </div>
        </div>

        <!-- Section/Course Breakdown -->
        <div class="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
            <div class="px-6 py-4 bg-teal-600 dark:bg-teal-700 border-b border-teal-500 dark:border-teal-600 flex items-center justify-between">
                <h2 class="text-lg font-bold text-white">📚 Section/Course Breakdown</h2>
                <?php if ($sectionSummary && $sectionSummary->num_rows > 10): ?>
                <button onclick="document.getElementById('all-sections').classList.toggle('hidden'); this.textContent = this.textContent.includes('Show All') ? 'Show Top 10' : 'Show All (' + <?php echo $sectionSummary->num_rows; ?> + ')'" class="text-xs text-white hover:text-teal-100 underline font-medium">Show All (<?php echo $sectionSummary->num_rows; ?>)</button>
                <?php endif; ?>
            </div>
            <div class="p-4">
                <?php
                $sectionSummary->data_seek(0);
                $allSections = [];
                while ($sec = $sectionSummary->fetch_assoc()) $allSections[] = $sec;
                $totalSections = count($allSections);
                $topSections = array_slice($allSections, 0, 10);
                $otherSections = array_slice($allSections, 10);
                $otherCount = 0;
                foreach ($otherSections as $os) $otherCount += $os['count'];
                ?>
                <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    <?php foreach ($topSections as $section): ?>
                    <div class="border border-teal-300 dark:border-teal-600 rounded-lg p-4">
                        <p class="text-lg font-bold text-teal-600 dark:text-teal-400"><?php echo $section['count']; ?></p>
                        <p class="text-sm text-gray-700 dark:text-gray-300 truncate" title="<?php echo htmlspecialchars($section['section_course']); ?>"><?php echo htmlspecialchars($section['section_course']); ?></p>
                    </div>
                    <?php endforeach; ?>
                    <?php if ($otherCount > 0): ?>
                    <div class="border border-gray-300 dark:border-gray-600 rounded-lg p-4">
                        <p class="text-lg font-bold text-gray-600 dark:text-gray-400"><?php echo $otherCount; ?></p>
                        <p class="text-sm text-gray-500 dark:text-gray-400">Others (<?php echo count($otherSections); ?> more)</p>
                    </div>
                    <?php endif; ?>
                </div>
                <?php if ($totalSections > 10): ?>
                <div id="all-sections" class="hidden mt-4 max-h-60 overflow-y-auto border border-gray-200 dark:border-gray-600 rounded-lg">
                    <table class="w-full divide-y divide-gray-200 dark:divide-gray-700">
                        <thead class="bg-gray-100 dark:bg-gray-700 sticky top-0"><tr><th class="px-4 py-2 text-left text-xs font-medium text-gray-700 dark:text-gray-200">Section/Course</th><th class="px-4 py-2 text-center text-xs font-medium text-gray-700 dark:text-gray-200">Count</th></tr></thead>
                        <tbody class="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                            <?php foreach ($allSections as $section): ?>
                            <tr class="hover:bg-gray-100 dark:hover:bg-gray-700"><td class="px-4 py-2 text-sm text-gray-900 dark:text-gray-100"><?php echo htmlspecialchars($section['section_course']); ?></td><td class="px-4 py-2 text-sm text-center font-medium text-teal-600 dark:text-teal-400"><?php echo $section['count']; ?></td></tr>
                            <?php endforeach; ?>
                        </tbody>
                    </table>
                </div>
                <?php endif; ?>
            </div>
        </div>

        <!-- Individual Patient Records -->
        <div class="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
            <div class="px-6 py-4 bg-teal-600 dark:bg-teal-700 border-b border-teal-500 dark:border-teal-600">
                <h2 class="text-lg font-bold text-white">📋 Patient Details - Selected Week</h2>
            </div>
            
            <!-- Desktop Patient Table -->
            <div class="hidden md:block overflow-x-auto max-h-96 overflow-y-auto">
                <table class="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                    <thead class="sticky top-0 bg-gray-100 dark:bg-gray-700">
                        <tr>
                            <th class="px-3 py-3 text-left text-xs font-medium text-gray-700 dark:text-gray-200 uppercase tracking-wider">Patient</th>
                            <th class="px-3 py-3 text-left text-xs font-medium text-gray-700 dark:text-gray-200 uppercase tracking-wider">Section/Course</th>
                            <th class="px-3 py-3 text-left text-xs font-medium text-gray-700 dark:text-gray-200 uppercase tracking-wider">Condition</th>
                            <th class="px-3 py-3 text-left text-xs font-medium text-gray-700 dark:text-gray-200 uppercase tracking-wider">Remarks</th>
                            <th class="px-3 py-3 text-left text-xs font-medium text-gray-700 dark:text-gray-200 uppercase tracking-wider">Date</th>
                        </tr>
                    </thead>
                    <tbody class="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                        <?php while ($detail = $weekDetails->fetch_assoc()): 
                            $detailDate = date('m/d/Y g:i A', strtotime($detail['created_at']));
                        ?>
                        <tr class="hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors duration-150">
                            <td class="px-3 py-3">
                                <div class="text-sm font-semibold text-gray-900 dark:text-gray-100"><?php echo htmlspecialchars($detail['full_name']); ?></div>
                                <div class="text-xs text-gray-500 dark:text-gray-400"><?php echo htmlspecialchars($detail['student_no']); ?> | Age: <?php echo $detail['age']; ?> | <?php echo $detail['gender']; ?></div>
                            </td>
                            <td class="px-3 py-3 text-sm text-gray-900 dark:text-gray-100"><?php echo htmlspecialchars($detail['section_course']); ?></td>
                            <td class="px-3 py-3 text-sm text-gray-900 dark:text-gray-100"><?php echo htmlspecialchars($detail['health_condition']); ?></td>
                            <td class="px-3 py-3 text-sm text-gray-600 dark:text-gray-400"><?php echo htmlspecialchars($detail['remarks']); ?></td>
                            <td class="px-3 py-3 text-sm text-gray-700 dark:text-gray-300 whitespace-nowrap"><?php echo $detailDate; ?></td>
                        </tr>
                        <?php endwhile; ?>
                    </tbody>
                </table>
            </div>

            <!-- Mobile Patient Cards -->
            <div class="md:hidden space-y-3 p-4 max-h-96 overflow-y-auto">
                <?php $weekDetails->data_seek(0); while ($detail = $weekDetails->fetch_assoc()): 
                    $detailDate = date('m/d/Y g:i A', strtotime($detail['created_at']));
                ?>
                <div class="bg-white dark:bg-gray-800 rounded-lg shadow border border-gray-200 dark:border-gray-700 p-3">
                    <div class="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-2"><?php echo htmlspecialchars($detail['full_name']); ?></div>
                    <div class="grid grid-cols-2 gap-1 text-xs">
                        <div><span class="text-gray-500 dark:text-gray-400">Student No:</span> <span class="text-gray-700 dark:text-gray-300"><?php echo htmlspecialchars($detail['student_no']); ?></span></div>
                        <div><span class="text-gray-500 dark:text-gray-400">Age/Gender:</span> <span class="text-gray-700 dark:text-gray-300"><?php echo $detail['age']; ?> / <?php echo $detail['gender']; ?></span></div>
                        <div class="col-span-2"><span class="text-gray-500 dark:text-gray-400">Section/Course:</span> <span class="text-gray-700 dark:text-gray-300"><?php echo htmlspecialchars($detail['section_course']); ?></span></div>
                        <div class="col-span-2"><span class="text-gray-500 dark:text-gray-400">Condition:</span> <span class="text-gray-700 dark:text-gray-300"><?php echo htmlspecialchars($detail['health_condition']); ?></span></div>
                        <div class="col-span-2"><span class="text-gray-500 dark:text-gray-400">Remarks:</span> <span class="text-gray-700 dark:text-gray-300"><?php echo htmlspecialchars($detail['remarks']); ?></span></div>
                        <div class="col-span-2"><span class="text-gray-500 dark:text-gray-400">Date:</span> <span class="text-gray-700 dark:text-gray-300"><?php echo $detailDate; ?></span></div>
                    </div>
                </div>
                <?php endwhile; ?>
            </div>
        </div>
    </div>
    <?php endif; ?>

</div>