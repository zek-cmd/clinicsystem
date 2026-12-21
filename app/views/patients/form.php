<form id="patient-form" method="POST" action="<?php echo $baseUrl . ($edit_mode ? 'patient/update' : 'patient/save'); ?>">
    
    <?php if ($edit_mode): ?>
        <input type="hidden" name="id" value="<?php echo htmlspecialchars($edit_data['id']); ?>">
    <?php endif; ?>

    <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 mb-3">
        <div>
            <label class="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Student/Patient No. <span class="text-red-500">*</span></label>
            <input type="text" name="student_no" autocomplete="off" required value="<?php echo htmlspecialchars($edit_data['student_no']); ?>" class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 text-sm focus:ring-2 focus:ring-teal-500 dark:focus:ring-teal-400 focus:border-transparent transition-colors duration-200">
        </div>
        
        <div>
            <label class="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Full Name <span class="text-red-500">*</span></label>
            <input type="text" name="full_name" autocomplete="off" required value="<?php echo htmlspecialchars($edit_data['full_name']); ?>" class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 text-sm focus:ring-2 focus:ring-teal-500 dark:focus:ring-teal-400 focus:border-transparent transition-colors duration-200">
        </div>

        <div>
            <label class="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Age <span class="text-red-500">*</span></label>
            <input type="number" name="age" autocomplete="off" required min="0" max="150" value="<?php echo htmlspecialchars($edit_data['age']); ?>" class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 text-sm focus:ring-2 focus:ring-teal-500 dark:focus:ring-teal-400 focus:border-transparent transition-colors duration-200">
        </div>

        <div>
            <label class="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Gender <span class="text-red-500">*</span></label>
            <select name="gender" required class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 text-sm focus:ring-2 focus:ring-teal-500 dark:focus:ring-teal-400 focus:border-transparent transition-colors duration-200">
                <option value="">Select</option>
                <option value="Male" <?php echo ($edit_data['gender'] == "Male") ? "selected" : ""; ?>>Male</option>
                <option value="Female" <?php echo ($edit_data['gender'] == "Female") ? "selected" : ""; ?>>Female</option>
            </select>
        </div>
    </div>

    <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 mb-3">
        <div>
            <label class="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Section/Course <span class="text-red-500">*</span></label>
            <input type="text" name="section_course" autocomplete="off" required value="<?php echo htmlspecialchars($edit_data['section_course']); ?>" class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 text-sm focus:ring-2 focus:ring-teal-500 dark:focus:ring-teal-400 focus:border-transparent transition-colors duration-200">
        </div>

        <div>
            <label class="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Contact No. <span class="text-red-500">*</span></label>
            <input type="text" name="contact_no" autocomplete="off" required value="<?php echo htmlspecialchars($edit_data['contact_no']); ?>" class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 text-sm focus:ring-2 focus:ring-teal-500 dark:focus:ring-teal-400 focus:border-transparent transition-colors duration-200">
        </div>

        <div>
            <label class="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Guardian Name <span class="text-red-500">*</span></label>
            <input type="text" name="guardian_name" autocomplete="off" required value="<?php echo htmlspecialchars($edit_data['guardian_name']); ?>" class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 text-sm focus:ring-2 focus:ring-teal-500 dark:focus:ring-teal-400 focus:border-transparent transition-colors duration-200">
        </div>

        <div>
            <label class="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Address <span class="text-red-500">*</span></label>
            <input type="text" name="address" autocomplete="off" required value="<?php echo htmlspecialchars($edit_data['address']); ?>" class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 text-sm focus:ring-2 focus:ring-teal-500 dark:focus:ring-teal-400 focus:border-transparent transition-colors duration-200">
        </div>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
        <div>
            <label class="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Health Condition <span class="text-red-500">*</span></label>
            <textarea name="health_condition" autocomplete="off" required rows="2" placeholder="Example: Asthma, Fever, Headache, Allergy, etc." class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 text-sm focus:ring-2 focus:ring-teal-500 dark:focus:ring-teal-400 focus:border-transparent transition-colors duration-200"><?php echo htmlspecialchars($edit_data['health_condition']); ?></textarea>
        </div>

        <div>
            <label class="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Remarks <span class="text-red-500">*</span></label>
            <textarea name="remarks" autocomplete="off" required rows="2" placeholder="Example: Given first aid, referred to nurse, sent home, etc." class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 text-sm focus:ring-2 focus:ring-teal-500 dark:focus:ring-teal-400 focus:border-transparent transition-colors duration-200"><?php echo htmlspecialchars($edit_data['remarks']); ?></textarea>
        </div>
    </div>

    <div class="flex gap-3 pt-2 border-t border-gray-200 dark:border-gray-700">
        <?php if ($edit_mode): ?>
            <button type="submit" name="update" class="px-6 py-2.5 bg-teal-600 hover:bg-teal-700 dark:bg-teal-700 dark:hover:bg-teal-600 text-white font-medium rounded-lg transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-2 dark:focus:ring-offset-gray-800 text-sm">
                Update Record
            </button>
            <button type="button" onclick="ModalManager.close()" class="px-6 py-2.5 bg-gray-500 hover:bg-gray-600 dark:bg-gray-600 dark:hover:bg-gray-500 text-white font-medium rounded-lg transition-colors duration-200 inline-flex items-center text-sm">
                Cancel
            </button>
        <?php else: ?>
            <button type="submit" name="save" class="px-6 py-2.5 bg-teal-600 hover:bg-teal-700 dark:bg-teal-700 dark:hover:bg-teal-600 text-white font-medium rounded-lg transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-2 dark:focus:ring-offset-gray-800 text-sm">
                Save Record
            </button>
            <button type="button" onclick="ModalManager.close()" class="px-6 py-2.5 bg-gray-500 hover:bg-gray-600 dark:bg-gray-600 dark:hover:bg-gray-500 text-white font-medium rounded-lg transition-colors duration-200 inline-flex items-center text-sm">
                Cancel
            </button>
        <?php endif; ?>
    </div>

</form>