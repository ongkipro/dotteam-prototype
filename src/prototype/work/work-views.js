      /* ==============================================================
         9B. TASK & WORK STUDIO V1 — BATCH A VIEWS (UI-05 & ALL TASKS)
         ============================================================== */
      function renderTaskStatusGlyph(task) {
        if (task.blocked) {
          return '<span class="work-glyph work-glyph-blocked" aria-hidden="true">' + ICONS.at_risk + '</span>';
        }
        if (task.status === 'done') {
          return '<span class="work-glyph work-glyph-done" aria-hidden="true">' + ICONS.on_track + '</span>';
        }
        if (task.status === 'in_review') {
          return '<span class="work-glyph work-glyph-review" aria-hidden="true">' +
            '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 2l5 2v4c0 3.1-2.1 5.2-5 6-2.9-.8-5-2.9-5-6V4l5-2z"/><path d="M5.8 8.2l1.5 1.5 3-3.2"/></svg>' +
          '</span>';
        }
        if (task.status === 'in_progress') {
          return '<span class="work-glyph work-glyph-progress" aria-hidden="true">' +
            '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="8" cy="8" r="5.5"/><path d="M8 4.8V8l2.2 1.4" stroke-linecap="round"/></svg>' +
          '</span>';
        }
        if (task.status === 'canceled') {
          return '<span class="work-glyph work-glyph-canceled" aria-hidden="true">' + ICONS.off_track + '</span>';
        }
        return '<span class="work-glyph work-glyph-open" aria-hidden="true">' +
          '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><circle cx="8" cy="8" r="5.5"/></svg>' +
        '</span>';
      }

      function renderTaskStatusPill(status) {
        return '<span class="work-status-pill work-status-' + esc(status) + '" data-task-status-pill="' + esc(status) + '">' +
          esc(t('taskStatus_' + status)) +
        '</span>';
      }

      function formatTaskDueShort(task) {
        if (!task || !task.dueIso) return t('workUnscheduledLabel');
        return fmtDate(task.dueIso, false);
      }

      function isTaskOverdue(task) {
        return Boolean(task && task.dueIso && !CLOSED_TASK_STATUSES.includes(task.status) && task.dueIso < AS_OF_ISO);
      }

      function renderWorkHeader(activeTab, subtitleText) {
        return (
          '<div class="page-header-row work-header-row">' +
            '<div class="page-header-text">' +
              '<div class="page-meta-strip">' +
                '<span>' + esc(state.role === 'owner' ? t('workMetaScopeOwner') : t('workMetaScopeMember')) + '</span>' +
              '</div>' +
              '<h1 class="page-heading">' + esc(t('screenWorkTitle')) + '</h1>' +
              '<p class="page-subtitle">' + esc(subtitleText) + '</p>' +
            '</div>' +
            '<div class="work-header-actions">' +
              '<button type="button" id="work-new-task-btn" class="btn btn-deferred btn-sm" data-action="deferred-action" data-deferred-action="workNewTaskDeferred" aria-label="' + esc(t('workNewTaskDeferred') + ' (' + t('deferredTag') + ')') + '">' +
                ICONS.plus +
                '<span>' + esc(t('workNewTaskDeferred')) + ' · ' + esc(t('deferredTag')) + '</span>' +
              '</button>' +
            '</div>' +
          '</div>' +
          '<div class="work-tabs-bar" role="tablist" aria-label="' + esc(t('screenWorkTitle')) + '">' +
            '<button type="button" role="tab" id="work-tab-my-work" class="work-tab' + (activeTab === 'my_work' ? ' is-active' : '') + '" aria-selected="' + (activeTab === 'my_work') + '" data-action="set-work-view" data-work-view="my_work">' +
              esc(t('workTabMyWork')) +
            '</button>' +
            '<button type="button" role="tab" id="work-tab-all-tasks" class="work-tab' + (activeTab === 'all_tasks' ? ' is-active' : '') + '" aria-selected="' + (activeTab === 'all_tasks') + '" data-action="set-work-view" data-work-view="all_tasks">' +
              esc(t('workTabAllTasks')) +
            '</button>' +
          '</div>'
        );
      }

      function renderMyWorkTaskCard(tk, allVisibleTasks, idPrefix) {
        const prj = state.projects.find((p) => p.id === tk.projectId && isProjectAuthorized(p, state.role));
        const depInfo = getTaskDependencyInfo(tk, allVisibleTasks);
        const overdue = isTaskOverdue(tk);
        const isSelected = state.selectedTaskId === tk.id;
        const btnId = idPrefix + '-' + tk.id;
        const isClosed = CLOSED_TASK_STATUSES.includes(tk.status);

        return (
          '<button type="button" id="' + esc(btnId) + '" class="work-task-card' + (isSelected ? ' is-selected' : '') + (tk.blocked ? ' is-blocked-row' : '') + '" data-action="open-task" data-task-id="' + esc(tk.id) + '" data-task-code="' + esc(tk.code) + '" data-task-status="' + esc(tk.status) + '" data-task-blocked="' + (tk.blocked ? 'true' : 'false') + '" data-trigger="#' + esc(btnId) + '" aria-pressed="' + (isSelected ? 'true' : 'false') + '">' +
            '<div class="work-task-card-left">' +
              renderTaskStatusGlyph(tk) +
              '<div class="work-task-card-main">' +
                '<div class="work-task-card-title' + (isClosed ? ' task-done-text' : '') + '">' + esc(loc(tk.title)) + '</div>' +
                '<div class="work-task-card-sub">' +
                  '<span class="work-code-mono">' + esc(tk.code) + '</span>' +
                  '<span class="meta-sep" aria-hidden="true">·</span>' +
                  '<span>' + esc(prj ? prj.name : '') + '</span>' +
                  (tk.blocked && tk.blockers && tk.blockers[0]
                    ? '<span class="meta-sep" aria-hidden="true">·</span><span class="work-sub-alert">' + esc(tk.blockers[0].id) + '</span>'
                    : '') +
                  (!depInfo.allMet && depInfo.unmet[0]
                    ? '<span class="meta-sep" aria-hidden="true">·</span><span class="work-sub-warn">' + esc(t('workDetailWaitingDep') + ': ' + depInfo.unmet[0].code) + '</span>'
                    : '') +
                '</div>' +
              '</div>' +
            '</div>' +
            '<div class="work-task-card-right">' +
              '<div class="work-task-badges">' +
                '<span class="priority-badge priority-' + esc(tk.priority) + '">' + esc(tk.priority) + '</span>' +
                renderTaskStatusPill(tk.status) +
                (tk.blocked ? '<span class="blocked-flag" data-blocked-chip="true">' + esc(t('blockedTag')) + '</span>' : '') +
              '</div>' +
              '<span class="work-due-label tabular' + (overdue ? ' is-overdue' : '') + '">' + esc(formatTaskDueShort(tk)) + '</span>' +
            '</div>' +
          '</button>'
        );
      }

      function renderMyWorkGroup(groupKey, label, tasks, allVisibleTasks, extraClass) {
        return (
          '<section class="work-group' + (extraClass ? ' ' + extraClass : '') + '" data-work-group="' + esc(groupKey) + '" aria-label="' + esc(label) + '">' +
            '<div class="work-group-header">' +
              '<h2 class="work-group-title' + (groupKey === 'overdue' && tasks.length > 0 ? ' is-overdue' : '') + '">' + esc(label) + '</h2>' +
              '<span class="section-count tabular">' + fmtNum(tasks.length) + '</span>' +
            '</div>' +
            (tasks.length > 0
              ? '<div class="work-card-stack">' +
                  tasks.map((tk) => renderMyWorkTaskCard(tk, allVisibleTasks, 'mw-tsk')).join('') +
                '</div>'
              : '<div class="work-group-empty">' + esc(t('workGroupEmptyUnscheduled')) + '</div>') +
          '</section>'
        );
      }

      function renderMyWorkView(visibleTasks) {
        const assignedTasks = state.simState === 'empty'
          ? []
          : getAssignedTasks(state.tasks, state.role, state.projects);
        const groups = groupMyWorkTasks(assignedTasks, AS_OF_ISO);
        const openAssignedCount = groups.overdue.length + groups.today.length + groups.upcoming.length + groups.unscheduled.length;
        const queue = getNextEligibleTask(assignedTasks, visibleTasks);
        const subtitle = openAssignedCount === 1
          ? t('workOpenCountSingle', { count: fmtNum(openAssignedCount) })
          : t('workOpenCountPlural', { count: fmtNum(openAssignedCount) });
        const northstar = state.projects.find((p) => p.id === 'prj_northstar');
        const northstarPct = northstar ? computeProjectProgress(northstar).percent : 50;

        if (assignedTasks.length === 0) {
          return (
            '<div class="content-container">' +
              renderStateBanners() +
              renderWorkHeader('my_work', subtitle) +
              '<div class="state-panel">' +
                '<div class="state-icon">' + ICONS.work + '</div>' +
                '<h2 class="state-title">' + esc(t('workEmptyAssignedTitle')) + '</h2>' +
                '<p class="state-desc">' + esc(t('workEmptyAssignedDesc')) + '</p>' +
                '<div class="state-actions">' +
                  '<button type="button" class="btn btn-primary btn-sm" data-action="set-work-view" data-work-view="all_tasks">' + esc(t('workEmptyAssignedAction')) + '</button>' +
                '</div>' +
              '</div>' +
            '</div>'
          );
        }

        const nextTask = queue.nextTask;
        const firstBlocked = queue.blocked[0] || null;
        const blockedIdLabel = firstBlocked && firstBlocked.blockers && firstBlocked.blockers[0] ? firstBlocked.blockers[0].id : 'BL-021';
        const waitingDeps = queue.notReady.filter((tk) => !getTaskDependencyInfo(tk, visibleTasks).allMet);

        return (
          '<div class="content-container">' +
            renderStateBanners() +
            renderWorkHeader('my_work', subtitle) +
            (state.role === 'owner'
              ? '<div class="work-context-note">' + esc(t('workOwnerMyWorkNote', { count: fmtNum(visibleTasks.length) })) + '</div>'
              : '') +

            '<div class="work-mywork-layout' + (state.selectedTaskId ? ' has-peek' : '') + '">' +
              '<div class="work-mywork-main">' +
                (groups.overdue.length > 0 ? renderMyWorkGroup('overdue', t('workGroupOverdue'), groups.overdue, visibleTasks, '') : '') +
                (groups.today.length > 0 ? renderMyWorkGroup('today', t('workGroupToday'), groups.today, visibleTasks, '') : '') +
                (groups.upcoming.length > 0 ? renderMyWorkGroup('upcoming', t('workGroupUpcoming'), groups.upcoming, visibleTasks, '') : '') +
                renderMyWorkGroup('unscheduled', t('workGroupUnscheduled'), groups.unscheduled, visibleTasks, 'work-group-compact') +

                (groups.completed.length > 0
                  ? '<div class="work-completed-wrap">' +
                      '<button type="button" class="text-link-btn" data-action="toggle-work-completed" aria-expanded="' + (state.workShowCompleted ? 'true' : 'false') + '">' +
                        esc(state.workShowCompleted
                          ? t('workHideCompleted', { count: fmtNum(groups.completed.length) })
                          : t('workShowCompleted', { count: fmtNum(groups.completed.length) })) +
                      '</button>' +
                      (state.workShowCompleted
                        ? '<div class="work-card-stack" style="margin-top:10px" data-work-group="completed">' +
                            groups.completed.map((tk) => renderMyWorkTaskCard(tk, visibleTasks, 'mw-done')).join('') +
                          '</div>'
                        : '') +
                    '</div>'
                  : '') +

                '<div class="work-scope-footnote">' +
                  '<span>' + esc(t('workUnassignedExcludedNote')) + '</span>' +
                  (state.role === 'member'
                    ? '<span>' + esc(t('workMemberScopeNote', { shown: fmtNum(visibleTasks.length), percent: fmtNum(northstarPct) })) + '</span>'
                    : '') +
                '</div>' +
              '</div>' +

              '<aside class="work-next-panel" aria-label="' + esc(t('workNextActionHeading')) + '">' +
                '<div class="work-next-head">' +
                  '<h2 class="work-next-title">' + esc(t('workNextActionHeading')) + '</h2>' +
                  '<p class="work-next-sub">' + esc(t('workNextActionSub')) + '</p>' +
                '</div>' +

                (nextTask
                  ? '<div class="work-next-highlight" data-next-eligible-code="' + esc(nextTask.code) + '">' +
                      '<div class="meta-inline">' +
                        '<span class="work-code-mono">' + esc(nextTask.code) + '</span>' +
                        '<span class="priority-badge priority-' + esc(nextTask.priority) + '">' + esc(nextTask.priority) + '</span>' +
                        renderTaskStatusPill(nextTask.status) +
                      '</div>' +
                      '<div class="work-next-task-name">' + esc(loc(nextTask.title)) + '</div>' +
                      '<div class="work-next-task-due tabular">' + esc(t('dueLabel') + ' ' + formatTaskDueShort(nextTask)) + '</div>' +
                      '<button type="button" id="work-open-next-btn" class="btn btn-primary btn-sm work-full-btn" data-action="open-task" data-task-id="' + esc(nextTask.id) + '" data-trigger="#work-open-next-btn">' +
                        esc(t('workOpenNextTask')) +
                      '</button>' +
                    '</div>'
                  : '<div class="work-next-empty">' + esc(t('workNoEligibleNext')) + '</div>') +

                (firstBlocked
                  ? '<div class="work-blocker-callout">' +
                      '<div class="work-blocker-callout-title">' + ICONS.at_risk + '<span>' + esc(t('workRequiredBlockerAlert')) + '</span></div>' +
                      '<p class="work-blocker-callout-desc">' + esc(t('workRequiredBlockerHint', { code: firstBlocked.code, blockerId: blockedIdLabel })) + '</p>' +
                      '<button type="button" id="work-open-blocked-btn" class="btn btn-secondary btn-sm work-full-btn" data-action="open-task" data-task-id="' + esc(firstBlocked.id) + '" data-trigger="#work-open-blocked-btn">' +
                        esc(t('workInspectBlockedTask')) +
                      '</button>' +
                    '</div>'
                  : '') +

                (queue.actionable.length > 0
                  ? '<div class="work-next-list-block">' +
                      '<div class="work-next-list-label">' + esc(t('workReadyListHeading')) + '</div>' +
                      '<ul class="work-next-ul">' +
                        queue.actionable.map((tk) =>
                          '<li><button type="button" id="mw-ready-' + esc(tk.id) + '" class="work-mini-link" data-action="open-task" data-task-id="' + esc(tk.id) + '" data-trigger="#mw-ready-' + esc(tk.id) + '">' +
                            '<span class="work-code-mono">' + esc(tk.code) + '</span> · ' + esc(loc(tk.title)) +
                          '</button></li>'
                        ).join('') +
                      '</ul>' +
                    '</div>'
                  : '') +

                (waitingDeps.length > 0
                  ? '<div class="work-next-list-block">' +
                      '<div class="work-next-list-label">' + esc(t('workWaitingDepHeading')) + '</div>' +
                      waitingDeps.map((tk) => {
                        const dep = getTaskDependencyInfo(tk, visibleTasks).unmet[0];
                        return '<p class="work-next-note">' + esc(t('workWaitingDepHint', { code: tk.code, depCode: dep ? dep.code : '' })) + '</p>';
                      }).join('') +
                    '</div>'
                  : '') +

                (queue.inReview.length > 0
                  ? '<div class="work-next-list-block">' +
                      '<div class="work-next-list-label">' + esc(t('workWaitingReviewHeading')) + '</div>' +
                      queue.inReview.map((tk) =>
                        '<div class="work-next-note"><span class="work-code-mono">' + esc(tk.code) + '</span> · ' + esc(t('workWaitingReviewHint')) + '</div>'
                      ).join('') +
                    '</div>'
                  : '') +
              '</aside>' +
            '</div>' +
          '</div>'
        );
      }

      function renderAllTasksView(visibleTasks) {
        if (state.simState === 'empty') {
          return (
            '<div class="content-container">' +
              renderStateBanners() +
              renderWorkHeader('all_tasks', t('workScopedCountPlural', { count: fmtNum(0) })) +
              '<div class="state-panel">' +
                '<div class="state-icon">' + ICONS.work + '</div>' +
                '<h2 class="state-title">' + esc(t('workEmptyAssignedTitle')) + '</h2>' +
                '<p class="state-desc">' + esc(t('workEmptyAssignedDesc')) + '</p>' +
                '<div class="state-actions">' +
                  '<button type="button" class="btn btn-secondary btn-sm" data-action="set-sim-state" data-state="normal">' + esc(t('returnNormal')) + '</button>' +
                '</div>' +
              '</div>' +
            '</div>'
          );
        }
        const visibleProjects = getVisibleProjects(state.projects, state.role);
        const filtered = state.simState === 'no_results'
          ? []
          : filterAndSortTasks(
              state.tasks,
              {
                search: state.workSearch,
                project: state.workProjectFilter,
                status: state.workStatusFilter,
                priority: state.workPriorityFilter,
                assignee: state.workAssigneeFilter,
                blockedOnly: state.workBlockedOnly,
                sort: state.workSort
              },
              state.projects,
              state.role,
              state.lang
            );

        const hasActiveFilters = Boolean(
          state.workSearch.trim() ||
          state.workProjectFilter !== 'all' ||
          state.workStatusFilter !== 'all' ||
          state.workPriorityFilter !== 'all' ||
          state.workAssigneeFilter !== 'all' ||
          state.workBlockedOnly ||
          state.simState === 'no_results'
        );

        const subtitle = hasActiveFilters
          ? t('workFilteredCount', { shown: fmtNum(filtered.length), total: fmtNum(visibleTasks.length) })
          : (visibleTasks.length === 1
              ? t('workScopedCountSingle', { count: fmtNum(visibleTasks.length) })
              : t('workScopedCountPlural', { count: fmtNum(visibleTasks.length) }));

        return (
          '<div class="content-container">' +
            renderStateBanners() +
            renderWorkHeader('all_tasks', subtitle) +

            '<div class="work-toolbar">' +
              '<div class="work-toolbar-row">' +
                '<div class="search-field work-search-field">' +
                  '<span class="search-icon">' + ICONS.search + '</span>' +
                  '<label class="sr-only" for="work-search-input">' + esc(t('workSearchPlaceholder')) + '</label>' +
                  '<input id="work-search-input" type="search" class="input" data-input="work-search" value="' + esc(state.workSearch) + '" placeholder="' + esc(t('workSearchPlaceholder')) + '" />' +
                  (state.workSearch
                    ? '<button type="button" class="search-clear" data-action="clear-work-search" aria-label="' + esc(t('clearSearch')) + '">' + ICONS.x + '</button>'
                    : '') +
                '</div>' +

                '<select id="work-project-filter" class="select work-select" data-select="work-project" aria-label="' + esc(t('workFilterProject')) + '">' +
                  '<option value="all">' + esc(t('workFilterAllProjects')) + '</option>' +
                  visibleProjects.map((p) =>
                    '<option value="' + esc(p.id) + '"' + (state.workProjectFilter === p.id ? ' selected' : '') + '>' + esc(p.name) + '</option>'
                  ).join('') +
                '</select>' +

                '<select id="work-status-filter" class="select work-select" data-select="work-status" aria-label="' + esc(t('workFilterStatus')) + '">' +
                  '<option value="all">' + esc(t('workFilterAllStatuses')) + '</option>' +
                  CANONICAL_TASK_STATUSES.map((st) =>
                    '<option value="' + esc(st) + '"' + (state.workStatusFilter === st ? ' selected' : '') + '>' + esc(t('taskStatus_' + st)) + '</option>'
                  ).join('') +
                '</select>' +

                '<select id="work-priority-filter" class="select work-select" data-select="work-priority" aria-label="' + esc(t('workFilterPriority')) + '">' +
                  '<option value="all">' + esc(t('workFilterAllPriorities')) + '</option>' +
                  ['P0', 'P1', 'P2', 'P3'].map((pri) =>
                    '<option value="' + esc(pri) + '"' + (state.workPriorityFilter === pri ? ' selected' : '') + '>' + esc(t('workPriorityLabel_' + pri)) + '</option>'
                  ).join('') +
                '</select>' +
              '</div>' +

              '<div class="work-toolbar-row work-toolbar-secondary">' +
                '<select id="work-assignee-filter" class="select work-select" data-select="work-assignee" aria-label="' + esc(t('workFilterAssignee')) + '">' +
                  '<option value="all"' + (state.workAssigneeFilter === 'all' ? ' selected' : '') + '>' + esc(t('workFilterAllAssignees')) + '</option>' +
                  '<option value="me"' + (state.workAssigneeFilter === 'me' ? ' selected' : '') + '>' + esc(t('workFilterAssignedToMe')) + '</option>' +
                  '<option value="unassigned"' + (state.workAssigneeFilter === 'unassigned' ? ' selected' : '') + '>' + esc(t('workFilterUnassigned')) + '</option>' +
                '</select>' +

                '<select id="work-sort-select" class="select work-select" data-select="work-sort" aria-label="' + esc(t('workSortLabel')) + '">' +
                  '<option value="priority"' + (state.workSort === 'priority' ? ' selected' : '') + '>' + esc(t('workSortLabel') + ': ' + t('workSortPriority')) + '</option>' +
                  '<option value="due"' + (state.workSort === 'due' ? ' selected' : '') + '>' + esc(t('workSortLabel') + ': ' + t('workSortDue')) + '</option>' +
                  '<option value="status"' + (state.workSort === 'status' ? ' selected' : '') + '>' + esc(t('workSortLabel') + ': ' + t('workSortStatus')) + '</option>' +
                  '<option value="code"' + (state.workSort === 'code' ? ' selected' : '') + '>' + esc(t('workSortLabel') + ': ' + t('workSortCode')) + '</option>' +
                '</select>' +

                '<button type="button" id="work-blocked-toggle" class="btn btn-secondary btn-sm work-filter-chip' + (state.workBlockedOnly ? ' is-active' : '') + '" data-action="toggle-work-blocked" aria-pressed="' + (state.workBlockedOnly ? 'true' : 'false') + '">' +
                  esc(t('workFilterBlockedOnly')) +
                '</button>' +

                (hasActiveFilters
                  ? '<button type="button" id="work-reset-filters-btn" class="text-link-btn" data-action="reset-work-filters">' + esc(t('workResetFilters')) + '</button>'
                  : '') +
              '</div>' +
            '</div>' +

            (filtered.length === 0
              ? '<div class="state-panel">' +
                  '<div class="state-icon">' + ICONS.search + '</div>' +
                  '<h2 class="state-title">' + esc(t('workNoMatchingTasksTitle')) + '</h2>' +
                  '<p class="state-desc">' + esc(t('workNoMatchingTasksDesc')) + '</p>' +
                  '<div class="state-actions">' +
                    '<button type="button" class="btn btn-secondary btn-sm" data-action="reset-work-filters">' + esc(t('workResetFilters')) + '</button>' +
                  '</div>' +
                '</div>'
              : '<div class="work-table-wrap">' +
                  '<table class="work-table" aria-label="' + esc(t('workTabAllTasks')) + '">' +
                    '<thead>' +
                      '<tr>' +
                        '<th>' + esc(t('workColTask')) + '</th>' +
                        '<th>' + esc(t('workColAssignee')) + '</th>' +
                        '<th>' + esc(t('workColPriority')) + '</th>' +
                        '<th>' + esc(t('workColStatus')) + '</th>' +
                        '<th class="num">' + esc(t('workColDue')) + '</th>' +
                      '</tr>' +
                    '</thead>' +
                    '<tbody>' +
                      filtered.map((tk) => {
                        const prj = state.projects.find((p) => p.id === tk.projectId && isProjectAuthorized(p, state.role));
                        const actor = getActorById(tk.assigneeId);
                        const depInfo = getTaskDependencyInfo(tk, visibleTasks);
                        const overdue = isTaskOverdue(tk);
                        const isSelected = state.selectedTaskId === tk.id;
                        const rowBtnId = 'at-row-' + tk.id;
                        const isClosed = CLOSED_TASK_STATUSES.includes(tk.status);

                        return (
                          '<tr class="work-tr' + (isSelected ? ' is-selected' : '') + '" data-task-id="' + esc(tk.id) + '" data-task-code="' + esc(tk.code) + '">' +
                            '<td>' +
                              '<button type="button" id="' + esc(rowBtnId) + '" class="work-row-trigger" data-action="open-task" data-task-id="' + esc(tk.id) + '" data-trigger="#' + esc(rowBtnId) + '" aria-pressed="' + (isSelected ? 'true' : 'false') + '">' +
                                renderTaskStatusGlyph(tk) +
                                '<span class="work-code-mono work-table-code">' + esc(tk.code) + '</span>' +
                                '<span class="work-row-text">' +
                                  '<span class="work-row-title' + (isClosed ? ' task-done-text' : '') + '">' + esc(loc(tk.title)) + '</span>' +
                                  '<span class="work-row-sub">' +
                                    esc(prj ? prj.name : '') +
                                    (tk.blocked ? ' · ' + esc(t('workDetailBlockerHeading')) : '') +
                                    (!depInfo.allMet && depInfo.unmet[0] ? ' · ' + esc(t('workDetailWaitingDep') + ' ' + depInfo.unmet[0].code) : '') +
                                  '</span>' +
                                '</span>' +
                              '</button>' +
                            '</td>' +
                            '<td>' +
                              '<span class="work-assignee-cell">' +
                                '<span class="work-mini-avatar' + (!actor ? ' is-unassigned' : '') + '" aria-hidden="true">' + esc(actor ? actor.initials : 'U') + '</span>' +
                                '<span>' + esc(actor ? actor.shortName : t('workUnassignedLabel')) + '</span>' +
                              '</span>' +
                            '</td>' +
                            '<td><span class="priority-badge priority-' + esc(tk.priority) + '">' + esc(tk.priority) + '</span></td>' +
                            '<td>' +
                              '<div class="work-status-cell">' +
                                renderTaskStatusPill(tk.status) +
                                (tk.blocked ? '<span class="blocked-flag" data-blocked-chip="true">' + esc(t('blockedTag')) + '</span>' : '') +
                              '</div>' +
                            '</td>' +
                            '<td class="num"><span class="work-due-label tabular' + (overdue ? ' is-overdue' : '') + '">' + esc(formatTaskDueShort(tk)) + '</span></td>' +
                          '</tr>'
                        );
                      }).join('') +
                    '</tbody>' +
                  '</table>' +
                '</div>' +

                '<div class="work-mobile-list" aria-label="' + esc(t('workTabAllTasks')) + '">' +
                  filtered.map((tk) => renderMyWorkTaskCard(tk, visibleTasks, 'at-mob')).join('') +
                '</div>') +
          '</div>'
        );
      }

      function renderWorkWorkspace() {
        const visibleTasks = getVisibleTasks(state.tasks, state.role, state.projects);

        if (state.selectedTaskId && state.taskDetailMode === 'full') {
          return renderTaskFullDetailPage(visibleTasks);
        }

        if (state.workView === 'all_tasks') {
          return renderAllTasksView(visibleTasks);
        }
        return renderMyWorkView(visibleTasks);
      }
