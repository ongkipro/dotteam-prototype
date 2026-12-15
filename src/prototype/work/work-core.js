      /* ==============================================================
         3B. UNIFIED TASK & WORK DOMAIN LOGIC (SHARED PURE LAYER)
         ============================================================== */
      function getActiveActor(role) {
        const actorId = ROLE_ACTOR_ID[role === 'owner' ? 'owner' : 'member'] || 'raka';
        return ACTORS[actorId] || ACTORS.raka;
      }

      function getActorById(actorId) {
        if (!actorId) return null;
        return ACTORS[actorId] || null;
      }

      function isTaskAuthorized(task, role, projects) {
        if (!task || !task.projectId) return false;
        const list = Array.isArray(projects) ? projects : INITIAL_PROJECTS;
        const project = list.find((p) => p.id === task.projectId);
        if (!project) return false;
        return isProjectAuthorized(project, role);
      }

      function getVisibleTasks(tasks, role, projects) {
        if (!Array.isArray(tasks)) return [];
        const projList = Array.isArray(projects) ? projects : INITIAL_PROJECTS;
        return tasks.filter((tk) => isTaskAuthorized(tk, role, projList));
      }

      function getAssignedTasks(tasks, role, projects, actorIdOverride) {
        const actorId = actorIdOverride || getActiveActor(role).id;
        return getVisibleTasks(tasks, role, projects).filter(
          (tk) => Boolean(tk.assigneeId) && tk.assigneeId === actorId
        );
      }

      function getTaskDependencyInfo(task, allTasks) {
        const deps = Array.isArray(task && task.dependsOn) ? task.dependsOn : [];
        if (deps.length === 0) {
          return { hasDeps: false, allMet: true, unmet: [], met: [] };
        }
        const pool = Array.isArray(allTasks) ? allTasks : [];
        const unmet = [];
        const met = [];
        for (const depId of deps) {
          const pred = pool.find((t) => t.id === depId);
          if (pred && pred.status === 'done') {
            met.push(pred);
          } else {
            unmet.push(pred || { id: depId, code: depId, status: 'unknown' });
          }
        }
        return {
          hasDeps: true,
          allMet: unmet.length === 0,
          unmet,
          met
        };
      }

      function compareTasksByPriorityAndDue(a, b) {
        const pa = PRIORITY_RANK[a.priority] !== undefined ? PRIORITY_RANK[a.priority] : 99;
        const pb = PRIORITY_RANK[b.priority] !== undefined ? PRIORITY_RANK[b.priority] : 99;
        if (pa !== pb) return pa - pb;
        const da = a.dueIso ? Date.parse(a.dueIso) : Number.MAX_SAFE_INTEGER;
        const db = b.dueIso ? Date.parse(b.dueIso) : Number.MAX_SAFE_INTEGER;
        const va = Number.isFinite(da) ? da : Number.MAX_SAFE_INTEGER;
        const vb = Number.isFinite(db) ? db : Number.MAX_SAFE_INTEGER;
        if (va !== vb) return va - vb;
        return String(a.id || '').localeCompare(String(b.id || ''));
      }

      function getNextEligibleTask(tasks, allTasks) {
        const list = Array.isArray(tasks) ? tasks : [];
        const refPool = Array.isArray(allTasks) ? allTasks : list;
        const openTasks = list.filter((tk) => tk && !CLOSED_TASK_STATUSES.includes(tk.status));
        const completed = list.filter((tk) => tk && CLOSED_TASK_STATUSES.includes(tk.status));

        const actionable = [];
        const blocked = [];
        const inReview = [];
        const notReady = [];

        for (const tk of openTasks) {
          const isExplicitlyUnassigned = Object.prototype.hasOwnProperty.call(tk, 'assigneeId') && !tk.assigneeId;
          const depInfo = getTaskDependencyInfo(tk, refPool);

          if (tk.blocked) {
            blocked.push(tk);
          } else if (tk.status === 'in_review') {
            inReview.push(tk);
          } else if (tk.status === 'backlog' || !depInfo.allMet || isExplicitlyUnassigned) {
            notReady.push(tk);
          } else {
            actionable.push(tk);
          }
        }

        actionable.sort(compareTasksByPriorityAndDue);
        blocked.sort(compareTasksByPriorityAndDue);
        inReview.sort(compareTasksByPriorityAndDue);
        notReady.sort(compareTasksByPriorityAndDue);

        if (actionable.length > 0) {
          return { nextTask: actionable[0], bucket: 'actionable', actionable, blocked, inReview, notReady, completed };
        }
        if (blocked.length > 0) {
          return { nextTask: blocked[0], bucket: 'blocked', actionable, blocked, inReview, notReady, completed };
        }
        if (inReview.length > 0) {
          return { nextTask: inReview[0], bucket: 'in_review', actionable, blocked, inReview, notReady, completed };
        }
        return { nextTask: null, bucket: null, actionable, blocked, inReview, notReady, completed };
      }

      function groupMyWorkTasks(tasks, asOfIso) {
        const refIso = asOfIso || AS_OF_ISO;
        const list = Array.isArray(tasks) ? tasks : [];
        const groups = {
          overdue: [],
          today: [],
          upcoming: [],
          unscheduled: [],
          completed: []
        };

        for (const tk of list) {
          if (!tk) continue;
          // Defensive invariant: unassigned records never enter personal assignment groups.
          if (Object.prototype.hasOwnProperty.call(tk, 'assigneeId') && !tk.assigneeId) {
            continue;
          }
          if (CLOSED_TASK_STATUSES.includes(tk.status)) {
            groups.completed.push(tk);
            continue;
          }
          if (!tk.dueIso) {
            groups.unscheduled.push(tk);
          } else if (tk.dueIso < refIso) {
            groups.overdue.push(tk);
          } else if (tk.dueIso === refIso) {
            groups.today.push(tk);
          } else {
            groups.upcoming.push(tk);
          }
        }

        groups.overdue.sort(compareTasksByPriorityAndDue);
        groups.today.sort(compareTasksByPriorityAndDue);
        groups.upcoming.sort(compareTasksByPriorityAndDue);
        groups.unscheduled.sort(compareTasksByPriorityAndDue);
        groups.completed.sort(compareTasksByPriorityAndDue);
        return groups;
      }

      function filterAndSortTasks(tasks, filters, projects, role, lang) {
        const visible = getVisibleTasks(tasks, role, projects);
        const query = ((filters && filters.search) || '').trim().toLowerCase();
        const projectFilter = (filters && filters.project) || 'all';
        const statusFilter = (filters && filters.status) || 'all';
        const priorityFilter = (filters && filters.priority) || 'all';
        const assigneeFilter = (filters && filters.assignee) || 'all';
        const blockedOnly = Boolean(filters && filters.blockedOnly);
        const sortBy = (filters && filters.sort) || 'priority';
        const activeLang = lang === 'id' ? 'id' : 'en';
        const activeActorId = getActiveActor(role).id;
        const projList = Array.isArray(projects) ? projects : INITIAL_PROJECTS;

        const filtered = visible.filter((tk) => {
          if (projectFilter !== 'all' && tk.projectId !== projectFilter) return false;
          if (statusFilter !== 'all' && tk.status !== statusFilter) return false;
          if (priorityFilter !== 'all' && tk.priority !== priorityFilter) return false;
          if (blockedOnly && !tk.blocked) return false;
          if (assigneeFilter === 'me' && tk.assigneeId !== activeActorId) return false;
          if (assigneeFilter === 'unassigned' && Boolean(tk.assigneeId)) return false;
          if (assigneeFilter !== 'all' && assigneeFilter !== 'me' && assigneeFilter !== 'unassigned' && tk.assigneeId !== assigneeFilter) {
            return false;
          }
          if (query) {
            const prj = projList.find((p) => p.id === tk.projectId);
            const actor = getActorById(tk.assigneeId);
            const titleText = tk.title ? (tk.title[activeLang] || tk.title.en || '') : '';
            const noteText = tk.note ? (tk.note[activeLang] || tk.note.en || '') : '';
            const blockerText = tk.blockerReason ? (tk.blockerReason[activeLang] || tk.blockerReason.en || '') : '';
            const haystack = [
              tk.code,
              tk.id,
              titleText,
              noteText,
              blockerText,
              prj ? prj.name : '',
              prj ? prj.code : '',
              actor ? actor.name : 'unassigned belum ditugaskan'
            ].join(' ').toLowerCase();
            if (!haystack.includes(query)) return false;
          }
          return true;
        });

        const sorted = filtered.slice();
        sorted.sort((a, b) => {
          if (sortBy === 'due') {
            const da = a.dueIso ? Date.parse(a.dueIso) : Number.MAX_SAFE_INTEGER;
            const db = b.dueIso ? Date.parse(b.dueIso) : Number.MAX_SAFE_INTEGER;
            if (da !== db) return da - db;
            return compareTasksByPriorityAndDue(a, b);
          }
          if (sortBy === 'status') {
            const sa = TASK_STATUS_RANK[a.status] !== undefined ? TASK_STATUS_RANK[a.status] : 99;
            const sb = TASK_STATUS_RANK[b.status] !== undefined ? TASK_STATUS_RANK[b.status] : 99;
            if (sa !== sb) return sa - sb;
            return compareTasksByPriorityAndDue(a, b);
          }
          if (sortBy === 'code') {
            return String(a.code || a.id).localeCompare(String(b.code || b.id));
          }
          return compareTasksByPriorityAndDue(a, b);
        });

        return sorted;
      }

      function sanitizeWorkStateForRole(nextState, normalizedRole, roleChanged) {
        const projects = nextState.projects || INITIAL_PROJECTS;
        const tasks = nextState.tasks || INITIAL_TASKS;

        if (nextState.selectedTaskId) {
          const selectedTask = tasks.find((tk) => tk.id === nextState.selectedTaskId);
          if (!selectedTask || !isTaskAuthorized(selectedTask, normalizedRole, projects)) {
            nextState.selectedTaskId = null;
            nextState.taskDetailMode = 'peek';
            nextState.lastTriggerSelector = null;
          }
        }

        if (roleChanged) {
          nextState.workSearch = '';
          nextState.workProjectFilter = 'all';
          nextState.workStatusFilter = 'all';
          nextState.workPriorityFilter = 'all';
          nextState.workAssigneeFilter = 'all';
          nextState.workBlockedOnly = false;
        } else if (nextState.workProjectFilter && nextState.workProjectFilter !== 'all') {
          const prj = projects.find((p) => p.id === nextState.workProjectFilter);
          if (!prj || !isProjectAuthorized(prj, normalizedRole)) {
            nextState.workProjectFilter = 'all';
          }
        }
        return nextState;
      }
