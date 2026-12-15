      /* ==============================================================
         10B. UI-06: CONTEXTUAL TASK DETAIL (PEEK DRAWER & FULL DETAIL)
         Read-only Batch A detail; mutations deferred to Batches B–C.
         ============================================================== */
      function renderTaskReadOnlySections(task, project, visibleTasks, isFullMode) {
        const actor = getActorById(task.assigneeId);
        const reviewer = getActorById(task.reviewerId);
        const prog = project ? computeProjectProgress(project) : { basis: 'unknown', percent: null };
        const milestone = project && task.milestoneId && Array.isArray(project.milestones)
          ? project.milestones.find((m) => m.id === task.milestoneId)
          : null;
        const depInfo = getTaskDependencyInfo(task, visibleTasks);
        const downstream = visibleTasks.filter((other) => Array.isArray(other.dependsOn) && other.dependsOn.includes(task.id));
        const activeBlockers = Array.isArray(task.blockers) ? task.blockers.filter((b) => !b.resolved) : [];
        const criteria = Array.isArray(task.criteria) ? task.criteria : [];
        const evidence = Array.isArray(task.evidence) ? task.evidence : [];
        const overdue = isTaskOverdue(task);

        let milestoneNote = t('workDetailMilestoneUnknownNote');
        if (prog.basis === 'milestone_points' && prog.percent !== null) {
          milestoneNote = t('workDetailMilestoneNote', { project: project ? project.name : '', percent: fmtNum(prog.percent) });
        } else if (prog.basis === 'retainer_kpi') {
          milestoneNote = t('workDetailMilestoneRetainerNote');
        }

        const reviewSummary = task.status === 'in_review' && task.reviewRequestId && reviewer
          ? t('workDetailReviewPending', { reqId: task.reviewRequestId, reviewer: reviewer.name })
          : task.status === 'done'
            ? t('workDetailReviewDone')
            : reviewer
              ? t('workDetailReviewNotStarted')
              : t('workDetailReviewNone');

        const mainContent =
          '<div class="detail-section">' +
            '<div class="work-detail-status-strip">' +
              renderTaskStatusPill(task.status) +
              (task.blocked ? '<span class="blocked-flag" data-blocked-chip="true">' + esc(t('blockedTag')) + '</span>' : '') +
              '<span class="priority-badge priority-' + esc(task.priority) + '">' + esc(t('workPriorityLabel_' + task.priority)) + '</span>' +
            '</div>' +
            (task.blocked
              ? '<div class="work-detail-inline-note">' + esc(t('workTaskStatusBannerBlocked', { status: t('taskStatus_' + task.status) })) + '</div>'
              : '') +
          '</div>' +

          '<div class="detail-section">' +
            '<div class="detail-section-label">' + esc(t('workDetailOutcome')) + '</div>' +
            '<p class="work-detail-desc">' + esc(loc(task.note)) + '</p>' +
          '</div>' +

          (activeBlockers.length > 0
            ? '<div class="detail-section">' +
                '<div class="detail-section-label">' + esc(t('workDetailBlockerHeading')) + '</div>' +
                activeBlockers.map((b) =>
                  '<div class="work-detail-alert work-detail-alert-amber" data-blocker-id="' + esc(b.id) + '">' +
                    '<div class="work-detail-alert-head">' + ICONS.at_risk + '<span>' + esc(t('workDetailBlockerHeading') + ' · ' + b.id) + '</span></div>' +
                    '<div class="work-detail-alert-title">' + esc(loc(b.title)) + '</div>' +
                    '<p class="work-detail-alert-body">' + esc(loc(b.detail)) + '</p>' +
                    '<div class="work-detail-alert-meta">' + esc(t('workDetailBlockerGate')) + '</div>' +
                    '<div class="work-detail-alert-meta">' + esc(t('workDetailBlockerRedaction')) + '</div>' +
                  '</div>'
                ).join('') +
                '<div class="row-actions">' +
                  '<button type="button" class="btn btn-deferred btn-sm" data-action="deferred-action" data-deferred-action="resolveBlocker" aria-label="' + esc(t('resolveBlocker') + ' (' + t('deferredTag') + ')') + '">' +
                    esc(t('resolveBlocker')) + ' · ' + esc(t('deferredTag')) +
                  '</button>' +
                '</div>' +
              '</div>'
            : '') +

          '<div class="detail-section">' +
            '<div class="detail-section-label">' + esc(t('workDetailDepsHeading')) + '</div>' +
            (depInfo.hasDeps
              ? '<div class="work-dep-list">' +
                  depInfo.unmet.map((pred) =>
                    '<div class="work-detail-alert work-detail-alert-amber">' +
                      '<div class="work-detail-alert-head">' + ICONS.at_risk + '<span>' + esc(t('workDetailWaitingDep')) + '</span></div>' +
                      '<p class="work-detail-alert-body">' + esc(t('workDetailDepUnmet', { code: pred.code, status: pred.status && pred.status !== 'unknown' ? t('taskStatus_' + pred.status) : pred.status })) + '</p>' +
                      (visibleTasks.some((vt) => vt.id === pred.id)
                        ? '<button type="button" class="btn btn-secondary btn-sm" data-action="open-task" data-task-id="' + esc(pred.id) + '">' + esc(t('workOpenTask') + ' · ' + pred.code) + '</button>'
                        : '') +
                    '</div>'
                  ).join('') +
                  depInfo.met.map((pred) =>
                    '<div class="work-dep-met">' +
                      '<span>' + esc(t('workDetailDepMet', { code: pred.code })) + '</span>' +
                    '</div>'
                  ).join('') +
                '</div>'
              : '<div class="work-muted-note">' + esc(t('workDetailNoDeps')) + '</div>') +
            (downstream.length > 0
              ? '<div class="work-downstream-box">' +
                  '<div class="kv-label">' + esc(t('workDetailBlocksHeading')) + '</div>' +
                  '<div class="work-downstream-links">' +
                    downstream.map((d) =>
                      '<button type="button" class="btn btn-secondary btn-sm" data-action="open-task" data-task-id="' + esc(d.id) + '">' +
                        '<span class="work-code-mono">' + esc(d.code) + '</span> · ' + esc(loc(d.title)) +
                      '</button>'
                    ).join('') +
                  '</div>' +
                '</div>'
              : '') +
          '</div>' +

          '<div class="detail-section">' +
            '<div class="detail-section-label">' + esc(t('workDetailCriteriaHeading')) + '</div>' +
            '<ul class="work-criteria-list">' +
              criteria.map((c) =>
                '<li class="work-criteria-item' + (c.met ? ' is-met' : '') + '">' +
                  '<span class="work-criteria-glyph" aria-hidden="true">' + (c.met ? ICONS.checkSmall : '') + '</span>' +
                  '<span class="work-criteria-text">' + esc(loc(c.text)) + '</span>' +
                  '<span class="work-criteria-state">' + esc(c.met ? t('workDetailCriteriaMet') : t('workDetailCriteriaPending')) + '</span>' +
                '</li>'
              ).join('') +
            '</ul>' +
            '<div class="work-muted-note">' + esc(t('workDetailCriteriaNote')) + '</div>' +
          '</div>' +

          '<div class="detail-section">' +
            '<div class="detail-section-label">' + esc(t('workDetailEvidenceHeading')) + '</div>' +
            (evidence.length > 0
              ? '<div class="work-evidence-list">' +
                  evidence.map((ev) =>
                    '<div class="work-evidence-item">' +
                      '<div>' +
                        '<div class="work-evidence-name">' + esc(ev.name) + '</div>' +
                        '<div class="work-evidence-id work-code-mono">' + esc(ev.id) + '</div>' +
                      '</div>' +
                      '<span class="work-status-pill ' + (ev.state === 'available' ? 'work-status-done' : 'work-status-canceled') + '">' +
                        esc(ev.state === 'available' ? t('workDetailEvidenceAvailable') : t('workDetailEvidenceFailed')) +
                      '</span>' +
                    '</div>'
                  ).join('') +
                '</div>'
              : '<div class="work-muted-note">' + esc(t('workDetailEvidenceNone')) + '</div>') +
          '</div>' +

          '<div class="detail-section">' +
            '<div class="detail-section-label">' + esc(t('workDetailReviewHeading')) + '</div>' +
            '<div class="work-review-box">' +
              '<p class="work-review-text">' + esc(reviewSummary) + '</p>' +
              (task.reviewRequired
                ? '<div class="work-muted-note">' + esc(t('workDetailReviewNoSelf')) + '</div>'
                : '') +
            '</div>' +
            '<div class="row-actions">' +
              '<button type="button" class="btn btn-deferred btn-sm" data-action="deferred-action" data-deferred-action="submitForReview" aria-label="' + esc(t('submitForReview') + ' (' + t('deferredTag') + ')') + '">' +
                esc(t('submitForReview')) + ' · ' + esc(t('deferredTag')) +
              '</button>' +
              '<button type="button" class="btn btn-deferred btn-sm" data-action="deferred-action" data-deferred-action="workAttachEvidenceDeferred" aria-label="' + esc(t('workAttachEvidenceDeferred') + ' (' + t('deferredTag') + ')') + '">' +
                esc(t('workAttachEvidenceDeferred')) + ' · ' + esc(t('deferredTag')) +
              '</button>' +
            '</div>' +
          '</div>';

        const propertiesCard =
          '<div class="' + (isFullMode ? 'work-full-props-card' : 'detail-section') + '">' +
            '<div class="detail-section-label">' + esc(t('workDetailProperties')) + '</div>' +
            '<div class="kv-grid">' +
              '<div>' +
                '<div class="kv-label">' + esc(t('workDetailStableId')) + '</div>' +
                '<div class="kv-val work-code-mono">' + esc(task.code) + ' · r' + fmtNum(task.revision || 1) + '</div>' +
                '<div class="work-muted-note work-code-mono">' + esc(task.id) + '</div>' +
              '</div>' +
              '<div>' +
                '<div class="kv-label">' + esc(t('workDetailProject')) + '</div>' +
                (project
                  ? '<div class="kv-val"><button type="button" class="text-link-btn" data-action="open-project" data-project-id="' + esc(project.id) + '">' + esc(project.name) + '</button></div>'
                  : '<div class="kv-val">—</div>') +
              '</div>' +
              '<div>' +
                '<div class="kv-label">' + esc(t('workDetailAssignee')) + '</div>' +
                '<div class="kv-val">' + esc(actor ? actor.name : t('workUnassignedLabel')) + '</div>' +
              '</div>' +
              '<div>' +
                '<div class="kv-label">' + esc(t('workDetailReviewer')) + '</div>' +
                '<div class="kv-val">' + esc(reviewer ? reviewer.name : '—') + '</div>' +
              '</div>' +
              '<div>' +
                '<div class="kv-label">' + esc(t('workDetailPriority')) + '</div>' +
                '<div class="kv-val">' + esc(t('workPriorityLabel_' + task.priority)) + '</div>' +
              '</div>' +
              '<div>' +
                '<div class="kv-label">' + esc(t('workDetailDueDate')) + '</div>' +
                '<div class="kv-val tabular' + (overdue ? ' is-overdue' : '') + '">' + esc(task.dueIso ? fmtDate(task.dueIso, true) : t('workUnscheduledLabel')) + '</div>' +
              '</div>' +
              '<div style="grid-column:1 / -1">' +
                '<div class="kv-label">' + esc(t('workDetailMilestone')) + '</div>' +
                '<div class="kv-val">' + esc(milestone ? loc(milestone.name) : t('workDetailNoMilestone')) + '</div>' +
                '<div class="work-muted-note" style="margin-top:4px">' + esc(milestoneNote) + '</div>' +
              '</div>' +
            '</div>' +
          '</div>';

        if (isFullMode) {
          return (
            '<div class="work-full-grid">' +
              '<div class="work-full-main">' + mainContent + '</div>' +
              '<aside class="work-full-side" aria-label="' + esc(t('workDetailProperties')) + '">' + propertiesCard + '</aside>' +
            '</div>'
          );
        }

        return (
          propertiesCard +
          mainContent +
          '<div class="detail-section">' +
            '<div class="work-readonly-banner">' + esc(t('workDetailReadOnlyBanner')) + '</div>' +
          '</div>'
        );
      }

      function renderTaskDetailPanel() {
        if (!state.selectedTaskId || state.taskDetailMode === 'full') return '';
        const task = state.tasks.find((tk) => tk.id === state.selectedTaskId);
        if (!task) return '';

        const authorized = isTaskAuthorized(task, state.role, state.projects);
        const project = authorized ? state.projects.find((p) => p.id === task.projectId) : null;
        const visibleTasks = authorized ? getVisibleTasks(state.tasks, state.role, state.projects) : [];
        const overlay = isDetailOverlayMode();
        const roleAttr = overlay ? 'role="dialog" aria-modal="true" data-focus-trap="true"' : 'role="region"';
        const panelClass = overlay ? 'detail-panel is-overlay-dialog work-task-drawer' : 'detail-panel is-docked-region work-task-drawer';

        // Fail-closed security invariant: never expose restricted task title, code, or project name.
        const panelAriaLabel = authorized ? (task.code + ' ' + loc(task.title)) : t('workRestrictedTaskTitle');

        return (
          '<div class="drawer-scrim is-open" data-action="close-detail" aria-hidden="true"></div>' +
          '<aside id="detail-panel-root" class="' + panelClass + '" ' + roleAttr + ' aria-label="' + esc(panelAriaLabel) + '" data-detail-kind="task">' +
            '<div class="detail-header">' +
              '<div style="display:flex;align-items:center;gap:8px;min-width:0">' +
                '<button type="button" id="detail-back-btn" class="detail-back-btn" data-action="close-detail" aria-label="' + esc(t('backToList')) + '">' +
                  ICONS.chevronLeft +
                  '<span>' + esc(t('backToList')) + '</span>' +
                '</button>' +
                (authorized
                  ? '<div style="min-width:0">' +
                      '<div class="work-drawer-title">' + esc(loc(task.title)) + '</div>' +
                      '<div class="work-drawer-sub"><span class="work-code-mono">' + esc(task.code) + '</span>' + (project ? ' · ' + esc(project.name) : '') + '</div>' +
                    '</div>'
                  : '<div style="min-width:0">' +
                      '<div class="work-drawer-title">' + esc(t('workRestrictedTaskTitle')) + '</div>' +
                    '</div>') +
              '</div>' +
              '<div style="display:flex;align-items:center;gap:6px;flex-shrink:0">' +
                (authorized
                  ? '<button type="button" id="task-expand-full-btn" class="btn btn-secondary btn-sm work-expand-btn" data-action="set-task-detail-mode" data-mode="full">' +
                      esc(t('workExpandFullDetail')) +
                    '</button>'
                  : '') +
                '<button type="button" id="detail-close-btn" class="icon-btn detail-close-desktop" data-action="close-detail" aria-label="' + esc(t('closePanel')) + '" title="' + esc(t('closePanel')) + ' (Esc)">' +
                  ICONS.x +
                '</button>' +
              '</div>' +
            '</div>' +
            '<div class="detail-body">' +
              (!authorized
                ? '<div class="state-panel">' +
                    '<div class="state-icon">' + ICONS.lock + '</div>' +
                    '<h2 class="state-title">' + esc(t('workRestrictedTaskTitle')) + '</h2>' +
                    '<p class="state-desc">' + esc(t('workRestrictedTaskDesc')) + '</p>' +
                    '<div class="state-actions">' +
                      '<button type="button" class="btn btn-primary btn-sm" data-action="set-role" data-role="owner">' + esc(t('switchToOwner')) + '</button>' +
                      '<button type="button" class="btn btn-secondary btn-sm" data-action="close-detail">' + esc(t('closePanel')) + '</button>' +
                    '</div>' +
                  '</div>'
                : renderTaskReadOnlySections(task, project, visibleTasks, false)) +
            '</div>' +
          '</aside>'
        );
      }

      function renderTaskFullDetailPage(visibleTasks) {
        const task = state.tasks.find((tk) => tk.id === state.selectedTaskId);
        const backLabel = state.workView === 'all_tasks' ? t('workBackToAllTasks') : t('workBackToMyWork');

        if (!task || !isTaskAuthorized(task, state.role, state.projects)) {
          return (
            '<div class="content-container">' +
              renderStateBanners() +
              '<div class="state-panel">' +
                '<div class="state-icon">' + ICONS.lock + '</div>' +
                '<h2 class="state-title">' + esc(t('workRestrictedTaskTitle')) + '</h2>' +
                '<p class="state-desc">' + esc(t('workRestrictedTaskDesc')) + '</p>' +
                '<div class="state-actions">' +
                  '<button type="button" class="btn btn-secondary btn-sm" data-action="close-detail">' + esc(backLabel) + '</button>' +
                '</div>' +
              '</div>' +
            '</div>'
          );
        }

        const project = state.projects.find((p) => p.id === task.projectId);

        return (
          '<div class="content-container work-full-page" data-detail-kind="task-full" data-task-id="' + esc(task.id) + '">' +
            renderStateBanners() +
            '<div class="work-full-topbar">' +
              '<button type="button" id="task-full-back-btn" class="btn btn-secondary btn-sm" data-action="close-detail">' +
                ICONS.chevronLeft +
                '<span>' + esc(backLabel) + '</span>' +
              '</button>' +
              '<button type="button" id="task-full-peek-btn" class="btn btn-secondary btn-sm work-peek-toggle-btn" data-action="set-task-detail-mode" data-mode="peek">' +
                esc(t('workCollapseToPeek')) +
              '</button>' +
            '</div>' +
            '<div class="page-header-row">' +
              '<div class="page-header-text">' +
                '<div class="page-meta-strip">' +
                  '<span class="work-code-mono">' + esc(task.code) + '</span>' +
                  (project ? '<span class="meta-sep" aria-hidden="true">·</span><span>' + esc(project.name) + '</span>' : '') +
                  '<span class="meta-sep" aria-hidden="true">·</span>' +
                  '<span>' + esc(t('workDetailSubtitle')) + '</span>' +
                '</div>' +
                '<h1 class="page-heading">' + esc(loc(task.title)) + '</h1>' +
              '</div>' +
            '</div>' +
            renderTaskReadOnlySections(task, project, visibleTasks, true) +
          '</div>'
        );
      }
