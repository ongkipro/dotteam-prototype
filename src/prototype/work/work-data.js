      /* ==============================================================
         2B. UNIFIED TASK & WORK STUDIO RECORDS (OPTION 1 — SINGLE SOURCE)
         Canonical reference date: 2026-12-15 (PDF Task & Work Studio V1).
         8 PDF fixture tasks (Member scope) + BPT-012 (Owner-only isolation).
         ============================================================== */
      const AS_OF_ISO = '2026-12-15';

      const CANONICAL_TASK_STATUSES = [
        'backlog',
        'ready',
        'in_progress',
        'in_review',
        'done',
        'canceled'
      ];

      const TASK_STATUS_RANK = {
        in_progress: 0,
        ready: 1,
        backlog: 2,
        in_review: 3,
        done: 4,
        canceled: 5
      };

      const ACTORS = {
        nadia: { id: 'nadia', role: 'owner', name: 'Nadia Kusuma', shortName: 'Nadia K.', initials: 'NK' },
        raka: { id: 'raka', role: 'member', name: 'Raka Pratama', shortName: 'Raka P.', initials: 'RP' },
        dimas: { id: 'dimas', role: 'member', name: 'Dimas Hartono', shortName: 'Dimas H.', initials: 'DH' },
        clara: { id: 'clara', role: 'member', name: 'Clara Tan', shortName: 'Clara T.', initials: 'CT' },
        sinta: { id: 'sinta', role: 'member', name: 'Sinta Wijaya', shortName: 'Sinta W.', initials: 'SW' }
      };

      const ROLE_ACTOR_ID = {
        owner: 'nadia',
        member: 'raka'
      };

      // Single authoritative runtime task collection (replaces isolated INITIAL_MEMBER_TASKS).
      const INITIAL_TASKS = [
        {
          id: 'task_nsc020',
          code: 'NSC-020',
          revision: 2,
          projectId: 'prj_northstar',
          milestoneId: 'ms_3',
          teamId: 'product',
          title: {
            en: 'Confirm delivery checklist',
            id: 'Konfirmasi checklist delivery'
          },
          note: {
            en: 'Confirm sprint 4 release prerequisites and QA sign-off items for Northstar Commerce.',
            id: 'Konfirmasi prasyarat rilis sprint 4 dan item sign-off QA untuk Northstar Commerce.'
          },
          priority: 'P1',
          dueIso: '2026-12-12',
          due: { en: '12 Dec', id: '12 Des' },
          status: 'ready',
          assigneeId: 'raka',
          reviewerId: 'nadia',
          reviewRequired: true,
          blocked: false,
          blockerReason: null,
          blockers: [],
          dependsOn: [],
          criteria: [
            { id: 'c_nsc020_1', text: { en: 'Release scope aligned with Product lead', id: 'Scope rilis selaras dengan lead Product' }, met: true },
            { id: 'c_nsc020_2', text: { en: 'Staging QA checklist confirmed', id: 'Checklist QA staging terkonfirmasi' }, met: false }
          ],
          evidence: [],
          reviewRequestId: null
        },
        {
          id: 'task_nsc021',
          code: 'NSC-021',
          revision: 3,
          projectId: 'prj_northstar',
          milestoneId: 'ms_3',
          teamId: 'engineering',
          title: {
            en: 'Resolve sandbox access',
            id: 'Selesaikan akses sandbox'
          },
          note: {
            en: 'Restore third-party payment sandbox access and capture redacted verification receipt without exposing credentials.',
            id: 'Pulihkan akses sandbox penyedia pembayaran pihak ketiga dan simpan bukti verifikasi teredaksi tanpa menampilkan kredensial.'
          },
          priority: 'P0',
          dueIso: '2026-12-15',
          due: { en: '15 Dec', id: '15 Des' },
          status: 'in_progress',
          assigneeId: 'raka',
          reviewerId: 'nadia',
          reviewRequired: true,
          blocked: true,
          blockerReason: {
            en: 'Required blocker BL-021: Sandbox provider access unavailable. Owner: integration lead. Follow-up: 15 Dec. Checkout integration cannot start.',
            id: 'Blocker wajib BL-021: Akses sandbox penyedia belum tersedia. Penanggung jawab: integration lead. Follow-up: 15 Des. Integrasi checkout belum dapat dimulai.'
          },
          blockers: [
            {
              id: 'BL-021',
              title: { en: 'Sandbox provider access unavailable', id: 'Akses sandbox penyedia belum tersedia' },
              detail: {
                en: 'Owner: integration lead. Follow-up: 15 Dec. Checkout integration (NSC-026) cannot start until resolved and independently accepted.',
                id: 'Penanggung jawab: integration lead. Follow-up: 15 Des. Integrasi checkout (NSC-026) belum dapat dimulai sampai selesai dan diterima secara independen.'
              },
              required: true,
              resolved: false
            }
          ],
          dependsOn: [],
          criteria: [
            { id: 'c_nsc021_1', text: { en: 'Access restored and checked', id: 'Akses dipulihkan dan diverifikasi' }, met: false },
            { id: 'c_nsc021_2', text: { en: 'Redacted access verification evidence', id: 'Bukti verifikasi akses teredaksi' }, met: false }
          ],
          evidence: [],
          reviewRequestId: null
        },
        {
          id: 'task_krt008',
          code: 'KRT-008',
          revision: 2,
          projectId: 'prj_karta',
          milestoneId: 'ms_k3',
          teamId: 'engineering',
          title: {
            en: 'Review campaign tracking',
            id: 'Review tracking campaign'
          },
          note: {
            en: 'Verify event tracking schema and dispatch telemetry tags before Surabaya hub expansion.',
            id: 'Verifikasi skema tracking event dan tag telemetri dispatch sebelum ekspansi hub Surabaya.'
          },
          priority: 'P1',
          dueIso: '2026-12-16',
          due: { en: '16 Dec', id: '16 Des' },
          status: 'ready',
          assigneeId: 'raka',
          reviewerId: 'dimas',
          reviewRequired: true,
          blocked: false,
          blockerReason: null,
          blockers: [],
          dependsOn: [],
          criteria: [
            { id: 'c_krt008_1', text: { en: 'Dispatch event schema verified', id: 'Skema event dispatch terverifikasi' }, met: true },
            { id: 'c_krt008_2', text: { en: 'Staging attribution check attached', id: 'Hasil cek atribusi staging terlampir' }, met: false }
          ],
          evidence: [
            { id: 'EV-KRT-r1', name: 'tracking-plan-v1.pdf', state: 'available' }
          ],
          reviewRequestId: null
        },
        {
          id: 'task_nsc026',
          code: 'NSC-026',
          revision: 4,
          projectId: 'prj_northstar',
          milestoneId: 'ms_3',
          teamId: 'engineering',
          title: {
            en: 'Validate checkout integration',
            id: 'Validasi integrasi checkout'
          },
          note: {
            en: 'Confirm checkout behavior with reproducible sandbox tests once required prerequisite NSC-021 is accepted.',
            id: 'Pastikan perilaku checkout dengan uji sandbox yang dapat direproduksi setelah prasyarat wajib NSC-021 disetujui.'
          },
          priority: 'P1',
          dueIso: '2026-12-16',
          due: { en: '16 Dec', id: '16 Des' },
          status: 'backlog',
          assigneeId: 'raka',
          reviewerId: 'nadia',
          reviewRequired: true,
          blocked: false,
          blockerReason: null,
          blockers: [],
          dependsOn: ['task_nsc021'],
          criteria: [
            { id: 'c_nsc026_1', text: { en: 'Payment request validated', id: 'Request pembayaran tervalidasi' }, met: false },
            { id: 'c_nsc026_2', text: { en: 'Failure scenarios tested', id: 'Skenario kegagalan telah diuji' }, met: false },
            { id: 'c_nsc026_3', text: { en: 'QA evidence attached', id: 'Evidence QA terlampir' }, met: false }
          ],
          evidence: [
            { id: 'EV-CONTRACT-r1', name: 'api-contract.pdf', state: 'available' }
          ],
          reviewRequestId: null
        },
        {
          id: 'task_nsc025',
          code: 'NSC-025',
          revision: 2,
          projectId: 'prj_northstar',
          milestoneId: 'ms_3',
          teamId: 'engineering',
          title: {
            en: 'Prepare API integration tests',
            id: 'Siapkan pengujian integrasi API'
          },
          note: {
            en: 'Draft reproducible contract and negative-path API tests for Northstar checkout endpoints.',
            id: 'Susun uji kontrak API dan skenario negatif yang dapat direproduksi untuk endpoint checkout Northstar.'
          },
          priority: 'P1',
          dueIso: '2026-12-18',
          due: { en: '18 Dec', id: '18 Des' },
          status: 'backlog',
          assigneeId: 'raka',
          reviewerId: 'nadia',
          reviewRequired: true,
          blocked: false,
          blockerReason: null,
          blockers: [],
          dependsOn: [],
          criteria: [
            { id: 'c_nsc025_1', text: { en: 'Negative-path assertions documented', id: 'Assertion skenario negatif terdokumentasi' }, met: false },
            { id: 'c_nsc025_2', text: { en: 'Fixtures free of real credentials', id: 'Fixture bebas kredensial asli' }, met: false }
          ],
          evidence: [],
          reviewRequestId: null
        },
        {
          id: 'task_sra014',
          code: 'SRA-014',
          revision: 3,
          projectId: 'prj_sora',
          milestoneId: null,
          teamId: 'engineering',
          title: {
            en: 'Submit monthly report',
            id: 'Kirim laporan bulanan'
          },
          note: {
            en: 'Cycle 08 engineering telemetry summary submitted for Sora Mobility executive KPI review.',
            id: 'Ringkasan telemetri engineering Siklus 08 telah dikirim untuk review KPI eksekutif Sora Mobility.'
          },
          priority: 'P2',
          dueIso: '2026-12-19',
          due: { en: '19 Dec', id: '19 Des' },
          status: 'in_review',
          assigneeId: 'raka',
          reviewerId: 'clara',
          reviewRequired: true,
          blocked: false,
          blockerReason: null,
          blockers: [],
          dependsOn: [],
          criteria: [
            { id: 'c_sra014_1', text: { en: 'Core Web Vitals SLA summary verified', id: 'Ringkasan SLA Core Web Vitals terverifikasi' }, met: true },
            { id: 'c_sra014_2', text: { en: 'Booking funnel telemetry attached', id: 'Telemetri funnel booking terlampir' }, met: true }
          ],
          evidence: [
            { id: 'EV-SRA-r1', name: 'cycle-08-telemetry-report.pdf', state: 'available' }
          ],
          reviewRequestId: 'RV-SRA-01'
        },
        {
          id: 'task_krt006',
          code: 'KRT-006',
          revision: 4,
          projectId: 'prj_karta',
          milestoneId: 'ms_k2',
          teamId: 'engineering',
          title: {
            en: 'Validate Meta Pixel events',
            id: 'Validasi event Meta Pixel'
          },
          note: {
            en: 'Completed and accepted via independent review; excluded from active eligible queue.',
            id: 'Selesai dan disetujui lewat review independen; dikecualikan dari antrean aktif.'
          },
          priority: 'P2',
          dueIso: '2026-12-14',
          due: { en: '14 Dec', id: '14 Des' },
          status: 'done',
          assigneeId: 'raka',
          reviewerId: 'dimas',
          reviewRequired: true,
          blocked: false,
          blockerReason: null,
          blockers: [],
          dependsOn: [],
          criteria: [
            { id: 'c_krt006_1', text: { en: 'Event ID deduplication verified', id: 'Deduplikasi event ID terverifikasi' }, met: true },
            { id: 'c_krt006_2', text: { en: 'Reviewer decision receipt recorded', id: 'Tanda terima keputusan reviewer tercatat' }, met: true }
          ],
          evidence: [
            { id: 'EV-KRT-PIX-r1', name: 'pixel-dedup-audit.json', state: 'available' }
          ],
          reviewRequestId: 'RV-KRT-06'
        },
        {
          id: 'task_nsc030',
          code: 'NSC-030',
          revision: 1,
          projectId: 'prj_northstar',
          milestoneId: null,
          teamId: 'product',
          title: {
            en: 'Document support checklist',
            id: 'Dokumentasikan checklist support'
          },
          note: {
            en: 'Unassigned and unscheduled backlog task awaiting triage; must not appear in personal My Work assignments.',
            id: 'Task backlog belum ditugaskan dan belum terjadwal menunggu triase; tidak boleh tampil di penugasan pribadi My Work.'
          },
          priority: 'P2',
          dueIso: null,
          due: { en: 'Unscheduled', id: 'Belum terjadwal' },
          status: 'backlog',
          assigneeId: null,
          reviewerId: 'nadia',
          reviewRequired: false,
          blocked: false,
          blockerReason: null,
          blockers: [],
          dependsOn: [],
          criteria: [
            { id: 'c_nsc030_1', text: { en: 'Accountable owner assigned before Ready', id: 'Penanggung jawab ditetapkan sebelum Ready' }, met: false },
            { id: 'c_nsc030_2', text: { en: 'Support escalation contacts confirmed', id: 'Kontak eskalasi support terkonfirmasi' }, met: false }
          ],
          evidence: [],
          reviewRequestId: null
        },
        {
          id: 'task_bpt012',
          code: 'BPT-012',
          revision: 2,
          projectId: 'prj_bumipay',
          milestoneId: 'ms_b3',
          teamId: 'finance',
          title: {
            en: 'Verify Q4 treasury reconciliation sign-off',
            id: 'Verifikasi sign-off rekonsiliasi treasury Q4'
          },
          note: {
            en: 'Owner-only treasury closing verification with BumiPay Financial controller before Q4 archive.',
            id: 'Verifikasi penutupan treasury khusus Owner bersama controller BumiPay Financial sebelum arsip Q4.'
          },
          priority: 'P1',
          dueIso: '2026-12-15',
          due: { en: '15 Dec', id: '15 Des' },
          status: 'ready',
          assigneeId: 'nadia',
          reviewerId: null,
          reviewRequired: false,
          blocked: false,
          blockerReason: null,
          blockers: [],
          dependsOn: [],
          criteria: [
            { id: 'c_bpt012_1', text: { en: 'Daily settlement ledger package attached', id: 'Paket buku besar settlement harian terlampir' }, met: true },
            { id: 'c_bpt012_2', text: { en: 'Client controller closing archive confirmed', id: 'Arsip penutupan controller klien terkonfirmasi' }, met: false }
          ],
          evidence: [
            { id: 'EV-BPT-r1', name: 'q4-settlement-summary.pdf', state: 'available' }
          ],
          reviewRequestId: null
        }
      ];

      // Derived read-only view for backward-compatible DotTeamCore API (zero duplicate runtime store).
      const INITIAL_MEMBER_TASKS = INITIAL_TASKS.filter((tk) => tk.assigneeId === 'raka');
