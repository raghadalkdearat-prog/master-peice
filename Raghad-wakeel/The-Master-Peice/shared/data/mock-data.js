/* Wakeel demo seed data. Static data only; no storage or application behavior. */
(function (root) {
  "use strict";
  const seed = {
  "clientSeed": {
    "10212": {
      "title": "تحديث بيانات شركة",
      "category": "معاملات الشركات",
      "city": "عمان",
      "department": "دائرة مراقبة الشركات",
      "priority": "عادي",
      "budget": 55,
      "deadline": "10/09/2026",
      "date": "04/09/2026",
      "status": "completed",
      "description": "متابعة تحديث بيانات شركة.",
      "offers": [
        {
          "id": "a",
          "name": "رائد الشامي",
          "rating": "4.8",
          "completed": 88,
          "price": 45,
          "days": 4,
          "notes": "تمت المتابعة."
        }
      ],
      "selected": "a"
    },
    "10218": {
      "title": "تصديق مستندات",
      "category": "الوثائق والمستندات",
      "city": "إربد",
      "department": "الجهة المختصة بالتصديق",
      "priority": "عادي",
      "budget": 20,
      "deadline": "15/09/2026",
      "date": "11/09/2026",
      "status": "completed",
      "description": "متابعة إجراءات تصديق مستندات رسمية.",
      "offers": [
        {
          "id": "a",
          "name": "نور العبدالله",
          "rating": "4.8",
          "completed": 93,
          "price": 18,
          "days": 2,
          "notes": "تمت المتابعة."
        }
      ],
      "selected": "a"
    },
    "10221": {
      "title": "نقل ملكية مركبة",
      "category": "معاملات المركبات",
      "city": "عمان",
      "department": "إدارة ترخيص السواقين والمركبات",
      "priority": "مهم",
      "budget": 55,
      "deadline": "22/09/2026",
      "date": "18/09/2026",
      "status": "completed",
      "description": "متابعة طلب نقل ملكية مركبة حسب الإجراءات المعمول بها.",
      "offers": [
        {
          "id": "a",
          "name": "ليث عمر",
          "rating": "4.7",
          "completed": 76,
          "price": 47,
          "days": 2,
          "notes": "تمت المتابعة."
        }
      ],
      "selected": "a"
    },
    "10225": {
      "title": "تجديد ترخيص مهني",
      "category": "التراخيص",
      "city": "إربد",
      "department": "البلدية المعنية",
      "priority": "عادي",
      "budget": 50,
      "deadline": "30/09/2026",
      "date": "24/09/2026",
      "status": "completed",
      "description": "متابعة تجديد رخصة مهنية واستكمال متطلباتها.",
      "offers": [
        {
          "id": "a",
          "name": "أحمد خالد",
          "rating": "4.9",
          "completed": 128,
          "price": 40,
          "days": 4,
          "notes": "تمت متابعة الإجراءات."
        }
      ],
      "selected": "a"
    },
    "10230": {
      "title": "استخراج وثائق شركة",
      "category": "الوثائق والمستندات",
      "city": "عمان",
      "department": "دائرة مراقبة الشركات",
      "priority": "عادي",
      "budget": 30,
      "deadline": "06/10/2026",
      "date": "02/10/2026",
      "status": "completed",
      "description": "طلب استخراج وثائق مرتبطة بشركة ومتابعة استلامها.",
      "offers": [
        {
          "id": "a",
          "name": "محمود الزعبي",
          "rating": "4.9",
          "completed": 151,
          "price": 25,
          "days": 2,
          "notes": "تمت متابعة الإجراءات المطلوبة."
        }
      ],
      "selected": "a"
    },
    "10231": {
      "title": "تجديد رخصة مركبة",
      "category": "معاملات المركبات",
      "city": "إربد",
      "department": "إدارة ترخيص السواقين والمركبات",
      "priority": "عادي",
      "budget": 35,
      "deadline": "15/10/2026",
      "date": "08/10/2026",
      "status": "active",
      "description": "أحتاج إلى متابعة إجراءات تجديد رخصة مركبة في إربد واستكمال الخطوات اللازمة.",
      "offers": [
        {
          "id": "a",
          "name": "أحمد خالد",
          "rating": "4.9",
          "completed": 128,
          "price": 28,
          "days": 3,
          "notes": "متابعة الإجراءات المطلوبة وإرسال تحديثات واضحة."
        },
        {
          "id": "b",
          "name": "ليث عمر",
          "rating": "4.7",
          "completed": 76,
          "price": 32,
          "days": 2,
          "notes": "متابعة الطلب والتنسيق على المستندات المطلوبة."
        }
      ],
      "selected": "a"
    },
    "10232": {
      "title": "متابعة معاملة أرض",
      "category": "العقارات والأراضي",
      "city": "عمان",
      "department": "دائرة الأراضي والمساحة",
      "priority": "مهم",
      "budget": 65,
      "deadline": "20/10/2026",
      "date": "07/10/2026",
      "status": "offers",
      "description": "أحتاج إلى شخص يتابع إجراءات معاملة تخص أرضًا في عمان ويبلغني بالوثائق والخطوات المطلوبة.",
      "offers": [
        {
          "id": "a",
          "name": "سامي حداد",
          "rating": "4.9",
          "completed": 214,
          "price": 48,
          "days": 4,
          "notes": "أتابع الطلب وأرسل تفاصيل الإجراءات والمواعيد."
        },
        {
          "id": "b",
          "name": "نور العبدالله",
          "rating": "4.8",
          "completed": 93,
          "price": 52,
          "days": 3,
          "notes": "تحديثات دورية ومراجعة المستندات المطلوبة."
        },
        {
          "id": "c",
          "name": "مروان منصور",
          "rating": "4.6",
          "completed": 61,
          "price": 43,
          "days": 5,
          "notes": "متابعة كاملة بحسب نطاق الطلب والمستندات."
        }
      ]
    },
    "10233": {
      "title": "تعديل سجل تجاري",
      "category": "معاملات الشركات",
      "city": "الزرقاء",
      "department": "دائرة مراقبة الشركات",
      "priority": "عادي",
      "budget": 45,
      "deadline": "22/10/2026",
      "date": "05/10/2026",
      "status": "active",
      "description": "أريد متابعة تعديل بيانات السجل التجاري والتأكد من استكمال المستندات الضرورية.",
      "offers": [
        {
          "id": "a",
          "name": "رائد الشامي",
          "rating": "4.8",
          "completed": 88,
          "price": 38,
          "days": 4,
          "notes": "أتابع المعاملة حتى إكمال التحديثات."
        }
      ],
      "selected": "a"
    }
  },
  "agentSeed": {
    "version": 1,
    "profile": {
      "name": "أحمد خالد",
      "email": "ahmad@example.com",
      "phone": "0790000000",
      "city": "إربد",
      "bio": "متابعة معاملات المركبات والتراخيص والوثائق، مع تواصل واضح وتحديثات منتظمة.",
      "services": [
        "معاملات المركبات",
        "التراخيص",
        "الوثائق والمستندات"
      ],
    },
    "preferences": {
      "offers": true,
      "requests": true,
      "messages": true,
      "payments": true
    },
    "requests": [
      {
        "id": "AG-2101",
        "title": "تجديد رخصة مركبة",
        "category": "معاملات المركبات",
        "city": "إربد",
        "department": "إدارة ترخيص السواقين والمركبات",
        "client": "محمد العلي",
        "budget": 35,
        "deadline": "2026-10-20",
        "date": "2026-10-08",
        "priority": "عادي",
        "description": "أحتاج إلى متابعة إجراءات تجديد رخصة مركبة واستكمال المتطلبات اللازمة.",
        "status": "open",
        "stage": 0,
        "messages": [],
        "updates": []
      },
      {
        "id": "AG-2102",
        "title": "متابعة معاملة أرض",
        "category": "العقارات والأراضي",
        "city": "عمان",
        "department": "دائرة الأراضي والمساحة",
        "client": "ليلى الحسن",
        "budget": 65,
        "deadline": "2026-10-23",
        "date": "2026-10-09",
        "priority": "مهم",
        "description": "متابعة معاملة أرض والتأكد من الوثائق المطلوبة ومواعيد المراجعة.",
        "status": "open",
        "stage": 0,
        "messages": [],
        "updates": []
      },
      {
        "id": "AG-2103",
        "title": "تصديق مستندات",
        "category": "الوثائق والمستندات",
        "city": "الزرقاء",
        "department": "الجهة المختصة بالتصديق",
        "client": "عمر سالم",
        "budget": 25,
        "deadline": "2026-10-21",
        "date": "2026-10-10",
        "priority": "عادي",
        "description": "متابعة تصديق مستندات والتنسيق بشأن إجراءات تسليمها.",
        "status": "open",
        "stage": 0,
        "messages": [],
        "updates": []
      },
      {
        "id": "AG-2104",
        "title": "تعديل سجل تجاري",
        "category": "معاملات الشركات",
        "city": "عمان",
        "department": "دائرة مراقبة الشركات",
        "client": "نور محمود",
        "budget": 50,
        "deadline": "2026-10-25",
        "date": "2026-10-08",
        "priority": "عادي",
        "description": "متابعة تعديل بيانات السجل التجاري واستكمال المستندات.",
        "status": "open",
        "stage": 0,
        "messages": [],
        "updates": []
      },
      {
        "id": "AG-2105",
        "title": "تجديد ترخيص مهني",
        "category": "التراخيص",
        "city": "إربد",
        "department": "البلدية المعنية",
        "client": "خالد محمد",
        "budget": 45,
        "deadline": "2026-10-19",
        "date": "2026-10-06",
        "priority": "عادي",
        "description": "متابعة تجديد ترخيص مهني وإبلاغي بآخر المستجدات.",
        "status": "active",
        "stage": 1,
        "messages": [
          {
            "by": "client",
            "text": "هل يمكنك توضيح المستندات المطلوبة قبل المراجعة؟",
            "date": "2026-10-10T09:30:00+03:00"
          }
        ],
        "updates": [
          {
            "text": "تمت مراجعة تفاصيل الطلب والبدء بمتابعة المتطلبات.",
            "date": "2026-10-09T10:00:00+03:00"
          }
        ]
      },
      {
        "id": "AG-2106",
        "title": "استخراج وثائق شركة",
        "category": "الوثائق والمستندات",
        "city": "عمان",
        "department": "دائرة مراقبة الشركات",
        "client": "سارة ناصر",
        "budget": 30,
        "deadline": "2026-10-05",
        "date": "2026-10-01",
        "priority": "عادي",
        "description": "استخراج الوثائق المطلوبة للشركة ومتابعة استلامها.",
        "status": "completed",
        "stage": 3,
        "messages": [],
        "updates": []
      },
      {
        "id": "AG-2107",
        "title": "تجديد رخصة مهنية",
        "category": "التراخيص",
        "city": "إربد",
        "department": "البلدية المعنية",
        "client": "يوسف حسن",
        "budget": 55,
        "deadline": "2026-09-29",
        "date": "2026-09-23",
        "priority": "عادي",
        "description": "متابعة تجديد الرخصة واستكمال متطلباتها.",
        "status": "completed",
        "stage": 3,
        "messages": [],
        "updates": []
      }
    ],
    "offers": [
      {
        "id": "O-1",
        "request": "AG-2102",
        "price": 48,
        "days": 4,
        "notes": "متابعة الإجراءات وتقديم تحديثات منتظمة.",
        "status": "pending",
        "date": "2026-10-10"
      },
      {
        "id": "O-2",
        "request": "AG-2104",
        "price": 42,
        "days": 3,
        "notes": "مراجعة المستندات والتنسيق على المتطلبات.",
        "status": "rejected",
        "date": "2026-10-09"
      },
      {
        "id": "O-3",
        "request": "AG-2105",
        "price": 38,
        "days": 3,
        "notes": "متابعة الطلب حتى استكمال الإجراءات.",
        "status": "accepted",
        "date": "2026-10-07"
      },
      {
        "id": "O-4",
        "request": "AG-2106",
        "price": 25,
        "days": 2,
        "notes": "متابعة استخراج الوثائق.",
        "status": "accepted",
        "date": "2026-10-02"
      },
      {
        "id": "O-5",
        "request": "AG-2107",
        "price": 40,
        "days": 4,
        "notes": "متابعة تجديد الترخيص.",
        "status": "accepted",
        "date": "2026-09-24"
      }
    ],
    "payments": [
      {
        "id": "PAY-1",
        "request": "AG-2106",
        "amount": 25,
        "status": "settled",
        "date": "2026-10-05"
      },
      {
        "id": "PAY-2",
        "request": "AG-2107",
        "amount": 40,
        "status": "settled",
        "date": "2026-09-29"
      }
    ],
    "reviews": [
      {
        "id": "R-1",
        "request": "AG-2106",
        "rating": 5,
        "title": "تواصل واضح وإنجاز مرتب",
        "comment": "التزم بالموعد ووضح خطوات المعاملة، وكانت المتابعة ممتازة.",
        "date": "2026-10-06"
      },
      {
        "id": "R-2",
        "request": "AG-2107",
        "rating": 4,
        "title": "خدمة جيدة",
        "comment": "متابعة جيدة للمعاملة وتحديثات مفيدة خلال التنفيذ.",
        "date": "2026-09-30"
      }
    ],
    "notifications": [
      {
        "id": "N-1",
        "type": "offer",
        "title": "تم قبول عرضك",
        "body": "تم إسناد معاملة تجديد الترخيص المهني إليك.",
        "request": "AG-2105",
        "read": false,
        "date": "2026-10-09T10:00:00+03:00"
      },
      {
        "id": "N-2",
        "type": "message",
        "title": "رسالة من العميل",
        "body": "وصل استفسار عن المستندات المطلوبة للمعاملة.",
        "request": "AG-2105",
        "read": false,
        "date": "2026-10-10T09:30:00+03:00"
      },
      {
        "id": "N-3",
        "type": "payment",
        "title": "تمت تسوية مستحقات معاملة",
        "body": "تحديث تجريبي لمستحقات استخراج وثائق الشركة.",
        "request": "AG-2106",
        "read": true,
        "date": "2026-10-05T12:00:00+03:00"
      }
    ],
    "tickets": []
  },
  "adminSeed": {
    "version": 1,
    "session": {
      "actor": "ADM-1"
    },
    "roles": [
      {
        "id": "root",
        "name": "مدير المنصة",
        "permissions": [
          "dashboard.view",
          "users.view",
          "users.edit",
          "users.suspend",
          "requests.view",
          "requests.moderate",
          "requests.status",
          "offers.moderate",
          "payments.view",
          "payments.manage",
          "support.view",
          "support.manage",
          "notifications.view",
          "notifications.create",
          "services.view",
          "services.manage",
          "settings.view",
          "settings.edit",
          "audit.view"
        ]
      }
    ],
    "admins": [
      {
        "id": "ADM-1",
        "name": "مدير المنصة",
        "email": "admin@wakeel.test",
        "role": "root",
        "status": "active",
        "preferences": {
          "requests": true,
          "support": true,
          "payments": true
        }
      }
    ],
    "users": [
      {
        "id": "U-1",
        "type": "client",
        "name": "محمد العلي",
        "email": "mohammed@example.com",
        "phone": "0791111111",
        "city": "إربد",
        "status": "active",
        "date": "2026-10-01"
      },
      {
        "id": "U-2",
        "type": "client",
        "name": "ليلى الحسن",
        "email": "layla@example.com",
        "phone": "0792222222",
        "city": "عمان",
        "status": "active",
        "date": "2026-10-02"
      },
      {
        "id": "U-3",
        "type": "agent",
        "name": "أحمد خالد",
        "email": "ahmad@example.com",
        "phone": "0793333333",
        "city": "إربد",
        "status": "active",
        "approval": "approved",
        "services": [
          "S-1",
          "S-4"
        ],
        "bio": "متابعة معاملات المركبات والوثائق.",
        "date": "2026-09-20"
      },
      {
        "id": "U-4",
        "type": "agent",
        "name": "نور العبدالله",
        "email": "noor@example.com",
        "phone": "0794444444",
        "city": "عمان",
        "status": "active",
        "approval": "approved",
        "services": [
          "S-2",
          "S-3"
        ],
        "bio": "متابعة معاملات الأراضي والشركات.",
        "date": "2026-09-25"
      },
      {
        "id": "U-5",
        "type": "agent",
        "name": "ليث عمر",
        "email": "laith@example.com",
        "phone": "0795555555",
        "city": "الزرقاء",
        "status": "active",
        "approval": "pending",
        "services": [
          "S-1",
          "S-5"
        ],
        "bio": "متابعة المعاملات والتراخيص.",
        "date": "2026-10-10"
      }
    ],
    "services": [
      {
        "id": "S-1",
        "name": "معاملات المركبات",
        "status": "active",
        "order": 1
      },
      {
        "id": "S-2",
        "name": "العقارات والأراضي",
        "status": "active",
        "order": 2
      },
      {
        "id": "S-3",
        "name": "معاملات الشركات",
        "status": "active",
        "order": 3
      },
      {
        "id": "S-4",
        "name": "الوثائق والمستندات",
        "status": "active",
        "order": 4
      },
      {
        "id": "S-5",
        "name": "التراخيص",
        "status": "active",
        "order": 5
      }
    ],
    "requests": [
      {
        "id": "REQ-3001",
        "title": "تجديد رخصة مركبة",
        "client": "U-1",
        "service": "S-1",
        "categorySnapshot": "معاملات المركبات",
        "city": "إربد",
        "department": "إدارة ترخيص السواقين والمركبات",
        "budget": 35,
        "deadline": "2026-10-20",
        "date": "2026-10-10",
        "description": "متابعة إجراءات تجديد رخصة مركبة واستكمال المتطلبات.",
        "status": "open",
        "visibility": "visible",
        "selected": null,
        "stage": 0,
        "notes": [],
        "messages": []
      },
      {
        "id": "REQ-3002",
        "title": "متابعة معاملة أرض",
        "client": "U-2",
        "service": "S-2",
        "categorySnapshot": "العقارات والأراضي",
        "city": "عمان",
        "department": "دائرة الأراضي والمساحة",
        "budget": 65,
        "deadline": "2026-10-23",
        "date": "2026-10-09",
        "description": "متابعة إجراءات معاملة أرض والتنسيق على المستندات.",
        "status": "active",
        "visibility": "visible",
        "selected": "O-2",
        "stage": 1,
        "notes": [],
        "messages": [
          {
            "by": "client",
            "text": "أحتاج إلى توضيح موعد المراجعة القادم.",
            "date": "2026-10-10T10:00:00+03:00"
          },
          {
            "by": "agent",
            "text": "سأراجع الموعد وأبلغك بالتحديث.",
            "date": "2026-10-10T11:00:00+03:00"
          }
        ]
      },
      {
        "id": "REQ-3003",
        "title": "استخراج وثائق شركة",
        "client": "U-1",
        "service": "S-4",
        "categorySnapshot": "الوثائق والمستندات",
        "city": "عمان",
        "department": "دائرة مراقبة الشركات",
        "budget": 30,
        "deadline": "2026-10-07",
        "date": "2026-10-03",
        "description": "استخراج الوثائق المطلوبة للشركة.",
        "status": "completed",
        "visibility": "visible",
        "selected": "O-3",
        "stage": 3,
        "notes": [],
        "messages": []
      },
      {
        "id": "REQ-3004",
        "title": "تجديد ترخيص مهني",
        "client": "U-2",
        "service": "S-5",
        "categorySnapshot": "التراخيص",
        "city": "إربد",
        "department": "البلدية المعنية",
        "budget": 50,
        "deadline": "2026-09-30",
        "date": "2026-09-24",
        "description": "متابعة تجديد الترخيص واستكمال المتطلبات.",
        "status": "completed",
        "visibility": "visible",
        "selected": "O-4",
        "stage": 3,
        "notes": [],
        "messages": []
      },
      {
        "id": "REQ-3005",
        "title": "تعديل سجل تجاري",
        "client": "U-2",
        "service": "S-3",
        "categorySnapshot": "معاملات الشركات",
        "city": "عمان",
        "department": "دائرة مراقبة الشركات",
        "budget": 45,
        "deadline": "2026-10-15",
        "date": "2026-10-04",
        "description": "متابعة تعديل السجل التجاري.",
        "status": "cancelled",
        "visibility": "hidden",
        "selected": "O-5",
        "stage": 1,
        "notes": [
          {
            "text": "تم إلغاء المعاملة في بيانات العرض.",
            "by": "ADM-1",
            "date": "2026-10-08"
          }
        ],
        "messages": []
      }
    ],
    "offers": [
      {
        "id": "O-1",
        "request": "REQ-3001",
        "agent": "U-3",
        "price": 28,
        "days": 3,
        "notes": "متابعة الإجراءات وإبلاغ العميل بالتحديثات.",
        "status": "pending"
      },
      {
        "id": "O-2",
        "request": "REQ-3002",
        "agent": "U-4",
        "price": 48,
        "days": 4,
        "notes": "متابعة المعاملة والتنسيق على المستندات.",
        "status": "accepted"
      },
      {
        "id": "O-3",
        "request": "REQ-3003",
        "agent": "U-3",
        "price": 25,
        "days": 2,
        "notes": "متابعة استخراج الوثائق.",
        "status": "accepted"
      },
      {
        "id": "O-4",
        "request": "REQ-3004",
        "agent": "U-3",
        "price": 40,
        "days": 4,
        "notes": "متابعة تجديد الترخيص.",
        "status": "accepted"
      },
      {
        "id": "O-5",
        "request": "REQ-3005",
        "agent": "U-4",
        "price": 38,
        "days": 3,
        "notes": "متابعة تعديل بيانات السجل.",
        "status": "accepted"
      }
    ],
    "payments": [
      {
        "id": "PAY-2",
        "request": "REQ-3002",
        "amount": 48,
        "status": "held",
        "entitlement": "held",
        "settlementHold": true,
        "date": "2026-10-09",
        "adjustments": []
      },
      {
        "id": "PAY-3",
        "request": "REQ-3003",
        "amount": 25,
        "status": "held",
        "entitlement": "pending",
        "settlementHold": false,
        "date": "2026-10-06",
        "adjustments": []
      },
      {
        "id": "PAY-4",
        "request": "REQ-3004",
        "amount": 40,
        "status": "completed",
        "entitlement": "settled",
        "settlementHold": false,
        "date": "2026-09-30",
        "adjustments": []
      },
      {
        "id": "PAY-5",
        "request": "REQ-3005",
        "amount": 38,
        "status": "held",
        "entitlement": "held",
        "settlementHold": true,
        "date": "2026-10-05",
        "adjustments": []
      }
    ],
    "tickets": [
      {
        "id": "T-1",
        "user": "U-2",
        "request": "REQ-3002",
        "subject": "استفسار عن موعد المعاملة",
        "description": "أحتاج إلى مراجعة موعد الإنجاز وتوضيح التأخير في متابعة المعاملة.",
        "category": "dispute",
        "priority": "high",
        "status": "open",
        "date": "2026-10-10",
        "replies": []
      },
      {
        "id": "T-2",
        "user": "U-3",
        "request": "REQ-3003",
        "subject": "استفسار عن المستحقات",
        "description": "أرجو توضيح حالة مستحقات معاملة استخراج الوثائق المكتملة.",
        "category": "payment",
        "priority": "normal",
        "status": "in-progress",
        "date": "2026-10-09",
        "replies": [
          {
            "by": "ADM-1",
            "text": "تم تسجيل الاستفسار للمراجعة مع القسم المختص.",
            "date": "2026-10-10"
          }
        ]
      }
    ],
    "reviews": [
      {
        "id": "REV-1",
        "request": "REQ-3003",
        "client": "U-1",
        "agent": "U-3",
        "rating": 5,
        "title": "متابعة ممتازة",
        "comment": "تواصل واضح والتزام بمتابعة خطوات المعاملة.",
        "visibility": "visible",
        "reported": false,
        "date": "2026-10-08"
      },
      {
        "id": "REV-2",
        "request": "REQ-3004",
        "client": "U-2",
        "agent": "U-3",
        "rating": 4,
        "title": "خدمة جيدة",
        "comment": "أنجز المعاملة، وأحتاج إلى توضيح بعض تفاصيل التواصل.",
        "visibility": "visible",
        "reported": true,
        "date": "2026-10-01"
      }
    ],
    "notifications": [
      {
        "id": "N-1",
        "recipient": "ADM-1",
        "request": "REQ-3002",
        "title": "شكوى تحتاج متابعة",
        "body": "توجد تذكرة مفتوحة مرتبطة بمعاملة أرض.",
        "read": false,
        "date": "2026-10-10"
      },
      {
        "id": "N-2",
        "recipient": "ADM-1",
        "request": null,
        "title": "ملف وكيل بانتظار المراجعة",
        "body": "راجع معلومات مقدم الخدمة ليث عمر.",
        "read": false,
        "date": "2026-10-10"
      }
    ],
    "audit": []
  },
  "serviceCatalogue": {
    "version": 1,
    "checked": "2026-10-13",
    "provinces": [
      {
        "id": "amman",
        "name": "عمان"
      },
      {
        "id": "irbid",
        "name": "إربد"
      },
      {
        "id": "zarqa",
        "name": "الزرقاء"
      },
      {
        "id": "balqa",
        "name": "البلقاء"
      },
      {
        "id": "ajloun",
        "name": "عجلون"
      },
      {
        "id": "jerash",
        "name": "جرش"
      },
      {
        "id": "mafraq",
        "name": "المفرق"
      },
      {
        "id": "madaba",
        "name": "مادبا"
      },
      {
        "id": "karak",
        "name": "الكرك"
      },
      {
        "id": "tafilah",
        "name": "الطفيلة"
      },
      {
        "id": "maan",
        "name": "معان"
      },
      {
        "id": "aqaba",
        "name": "العقبة"
      }
    ],
    "ministries": [
      {
        "id": "interior",
        "name": "وزارة الداخلية",
        "url": "https://moi.gov.jo/",
        "source": "https://www.pm.gov.jo/AR/Pages/دليل_الوزارات_والدوائر_الحكومية"
      },
      {
        "id": "justice",
        "name": "وزارة العدل",
        "url": "https://moj.gov.jo/",
        "source": "https://www.pm.gov.jo/AR/Pages/دليل_الوزارات_والدوائر_الحكومية"
      },
      {
        "id": "finance",
        "name": "وزارة المالية",
        "url": "https://mof.gov.jo/",
        "source": "https://www.pm.gov.jo/AR/Pages/دليل_الوزارات_والدوائر_الحكومية"
      },
      {
        "id": "industry",
        "name": "وزارة الصناعة والتجارة والتموين",
        "url": "https://mit.gov.jo/",
        "source": "https://www.pm.gov.jo/AR/Pages/دليل_الوزارات_والدوائر_الحكومية"
      },
      {
        "id": "education",
        "name": "وزارة التربية والتعليم",
        "url": "https://moe.gov.jo/",
        "source": "https://www.pm.gov.jo/AR/Pages/دليل_الوزارات_والدوائر_الحكومية"
      },
      {
        "id": "higher",
        "name": "وزارة التعليم العالي والبحث العلمي",
        "url": "https://mohe.gov.jo/",
        "source": "https://www.pm.gov.jo/AR/Pages/دليل_الوزارات_والدوائر_الحكومية"
      },
      {
        "id": "health",
        "name": "وزارة الصحة",
        "url": "https://moh.gov.jo/",
        "source": "https://www.pm.gov.jo/AR/Pages/دليل_الوزارات_والدوائر_الحكومية"
      },
      {
        "id": "agriculture",
        "name": "وزارة الزراعة",
        "url": "https://moa.gov.jo/",
        "source": "https://www.pm.gov.jo/AR/Pages/دليل_الوزارات_والدوائر_الحكومية"
      },
      {
        "id": "labor",
        "name": "وزارة العمل",
        "url": "https://mol.gov.jo/",
        "source": "https://www.pm.gov.jo/AR/Pages/دليل_الوزارات_والدوائر_الحكومية"
      },
      {
        "id": "social",
        "name": "وزارة التنمية الاجتماعية",
        "url": "https://mosd.gov.jo/",
        "source": "https://www.pm.gov.jo/AR/Pages/دليل_الوزارات_والدوائر_الحكومية"
      },
      {
        "id": "foreign",
        "name": "وزارة الخارجية وشؤون المغتربين",
        "url": "https://mfa.gov.jo/",
        "source": "https://www.pm.gov.jo/AR/Pages/دليل_الوزارات_والدوائر_الحكومية"
      },
      {
        "id": "water",
        "name": "وزارة المياه والري",
        "url": "https://mwi.gov.jo/",
        "source": "https://www.pm.gov.jo/AR/Pages/دليل_الوزارات_والدوائر_الحكومية"
      },
      {
        "id": "works",
        "name": "وزارة الأشغال العامة والإسكان",
        "url": "https://mpwh.gov.jo/",
        "source": "https://www.pm.gov.jo/AR/Pages/دليل_الوزارات_والدوائر_الحكومية"
      },
      {
        "id": "local",
        "name": "وزارة الإدارة المحلية",
        "url": "https://mola.gov.jo/",
        "source": "https://www.pm.gov.jo/AR/Pages/دليل_الوزارات_والدوائر_الحكومية"
      },
      {
        "id": "tourism",
        "name": "وزارة السياحة والآثار",
        "url": "https://mota.gov.jo/",
        "source": "https://www.pm.gov.jo/AR/Pages/دليل_الوزارات_والدوائر_الحكومية"
      },
      {
        "id": "transport",
        "name": "وزارة النقل",
        "url": "https://mot.gov.jo/",
        "source": "https://www.pm.gov.jo/AR/Pages/دليل_الوزارات_والدوائر_الحكومية"
      },
      {
        "id": "energy",
        "name": "وزارة الطاقة والثروة المعدنية",
        "url": "https://memr.gov.jo/",
        "source": "https://www.pm.gov.jo/AR/Pages/دليل_الوزارات_والدوائر_الحكومية"
      },
      {
        "id": "environment",
        "name": "وزارة البيئة",
        "url": "https://moenv.gov.jo/",
        "source": "https://www.pm.gov.jo/AR/Pages/دليل_الوزارات_والدوائر_الحكومية"
      },
      {
        "id": "awqaf",
        "name": "وزارة الأوقاف والشؤون والمقدسات الإسلامية",
        "url": "https://awqaf.gov.jo/",
        "source": "https://www.pm.gov.jo/AR/Pages/دليل_الوزارات_والدوائر_الحكومية"
      },
      {
        "id": "culture",
        "name": "وزارة الثقافة",
        "url": "https://culture.gov.jo/",
        "source": "https://www.pm.gov.jo/AR/Pages/دليل_الوزارات_والدوائر_الحكومية"
      },
      {
        "id": "youth",
        "name": "وزارة الشباب",
        "url": "https://moy.gov.jo/",
        "source": "https://www.pm.gov.jo/AR/Pages/دليل_الوزارات_والدوائر_الحكومية"
      },
      {
        "id": "digital",
        "name": "وزارة الاقتصاد الرقمي والريادة",
        "url": "https://modee.gov.jo/",
        "source": "https://www.pm.gov.jo/AR/Pages/دليل_الوزارات_والدوائر_الحكومية"
      },
      {
        "id": "planning",
        "name": "وزارة التخطيط والتعاون الدولي",
        "url": "https://mop.gov.jo/",
        "source": "https://www.pm.gov.jo/AR/Pages/دليل_الوزارات_والدوائر_الحكومية"
      },
      {
        "id": "political",
        "name": "وزارة الشؤون السياسية والبرلمانية",
        "url": "https://moppa.gov.jo/",
        "source": "https://www.pm.gov.jo/AR/Pages/دليل_الوزارات_والدوائر_الحكومية"
      },
      {
        "id": "communication",
        "name": "وزارة الاتصال الحكومي",
        "url": "https://mogc.gov.jo/",
        "source": "https://www.pm.gov.jo/AR/Pages/دليل_الوزارات_والدوائر_الحكومية"
      },
      {
        "id": "investment",
        "name": "وزارة الاستثمار",
        "url": "https://moin.gov.jo/",
        "source": "https://moin.gov.jo/"
      },
      {
        "id": "defense",
        "name": "وزارة الدفاع",
        "url": "https://pm.gov.jo/",
        "source": "https://www.pm.gov.jo/AR/Pages/دليل_الوزارات_والدوائر_الحكومية"
      }
    ],
    "departments": [
      {
        "id": "interior-central",
        "ministry": "interior",
        "name": "وزارة الداخلية",
        "city": "",
        "source": "https://moi.gov.jo/",
        "group": "interior",
        "scope": "central"
      },
      {
        "id": "justice-central",
        "ministry": "justice",
        "name": "وزارة العدل",
        "city": "",
        "source": "https://moj.gov.jo/",
        "group": "justice",
        "scope": "central"
      },
      {
        "id": "finance-central",
        "ministry": "finance",
        "name": "وزارة المالية",
        "city": "",
        "source": "https://mof.gov.jo/",
        "group": "finance",
        "scope": "central"
      },
      {
        "id": "industry-central",
        "ministry": "industry",
        "name": "وزارة الصناعة والتجارة والتموين",
        "city": "",
        "source": "https://mit.gov.jo/",
        "group": "industry",
        "scope": "central"
      },
      {
        "id": "education-central",
        "ministry": "education",
        "name": "وزارة التربية والتعليم",
        "city": "",
        "source": "https://moe.gov.jo/",
        "group": "education",
        "scope": "central"
      },
      {
        "id": "higher-central",
        "ministry": "higher",
        "name": "وزارة التعليم العالي والبحث العلمي",
        "city": "",
        "source": "https://mohe.gov.jo/",
        "group": "higher",
        "scope": "central"
      },
      {
        "id": "health-central",
        "ministry": "health",
        "name": "وزارة الصحة",
        "city": "",
        "source": "https://moh.gov.jo/",
        "group": "health",
        "scope": "central"
      },
      {
        "id": "agriculture-central",
        "ministry": "agriculture",
        "name": "وزارة الزراعة",
        "city": "",
        "source": "https://moa.gov.jo/",
        "group": "agriculture",
        "scope": "central"
      },
      {
        "id": "labor-central",
        "ministry": "labor",
        "name": "وزارة العمل",
        "city": "",
        "source": "https://mol.gov.jo/",
        "group": "labor",
        "scope": "central"
      },
      {
        "id": "social-central",
        "ministry": "social",
        "name": "وزارة التنمية الاجتماعية",
        "city": "",
        "source": "https://mosd.gov.jo/",
        "group": "social",
        "scope": "central"
      },
      {
        "id": "foreign-central",
        "ministry": "foreign",
        "name": "وزارة الخارجية وشؤون المغتربين",
        "city": "",
        "source": "https://mfa.gov.jo/",
        "group": "foreign",
        "scope": "central"
      },
      {
        "id": "water-central",
        "ministry": "water",
        "name": "وزارة المياه والري",
        "city": "",
        "source": "https://mwi.gov.jo/",
        "group": "water",
        "scope": "central"
      },
      {
        "id": "works-central",
        "ministry": "works",
        "name": "وزارة الأشغال العامة والإسكان",
        "city": "",
        "source": "https://mpwh.gov.jo/",
        "group": "works",
        "scope": "central"
      },
      {
        "id": "local-central",
        "ministry": "local",
        "name": "وزارة الإدارة المحلية",
        "city": "",
        "source": "https://mola.gov.jo/",
        "group": "local",
        "scope": "central"
      },
      {
        "id": "tourism-central",
        "ministry": "tourism",
        "name": "وزارة السياحة والآثار",
        "city": "",
        "source": "https://mota.gov.jo/",
        "group": "tourism",
        "scope": "central"
      },
      {
        "id": "transport-central",
        "ministry": "transport",
        "name": "وزارة النقل",
        "city": "",
        "source": "https://mot.gov.jo/",
        "group": "transport",
        "scope": "central"
      },
      {
        "id": "energy-central",
        "ministry": "energy",
        "name": "وزارة الطاقة والثروة المعدنية",
        "city": "",
        "source": "https://memr.gov.jo/",
        "group": "energy",
        "scope": "central"
      },
      {
        "id": "environment-central",
        "ministry": "environment",
        "name": "وزارة البيئة",
        "city": "",
        "source": "https://moenv.gov.jo/",
        "group": "environment",
        "scope": "central"
      },
      {
        "id": "awqaf-central",
        "ministry": "awqaf",
        "name": "وزارة الأوقاف والشؤون والمقدسات الإسلامية",
        "city": "",
        "source": "https://awqaf.gov.jo/",
        "group": "awqaf",
        "scope": "central"
      },
      {
        "id": "culture-central",
        "ministry": "culture",
        "name": "وزارة الثقافة",
        "city": "",
        "source": "https://culture.gov.jo/",
        "group": "culture",
        "scope": "central"
      },
      {
        "id": "youth-central",
        "ministry": "youth",
        "name": "وزارة الشباب",
        "city": "",
        "source": "https://moy.gov.jo/",
        "group": "youth",
        "scope": "central"
      },
      {
        "id": "digital-central",
        "ministry": "digital",
        "name": "وزارة الاقتصاد الرقمي والريادة",
        "city": "",
        "source": "https://modee.gov.jo/",
        "group": "digital",
        "scope": "central"
      },
      {
        "id": "planning-central",
        "ministry": "planning",
        "name": "وزارة التخطيط والتعاون الدولي",
        "city": "",
        "source": "https://mop.gov.jo/",
        "group": "planning",
        "scope": "central"
      },
      {
        "id": "political-central",
        "ministry": "political",
        "name": "وزارة الشؤون السياسية والبرلمانية",
        "city": "",
        "source": "https://moppa.gov.jo/",
        "group": "political",
        "scope": "central"
      },
      {
        "id": "communication-central",
        "ministry": "communication",
        "name": "وزارة الاتصال الحكومي",
        "city": "",
        "source": "https://mogc.gov.jo/",
        "group": "communication",
        "scope": "central"
      },
      {
        "id": "investment-central",
        "ministry": "investment",
        "name": "وزارة الاستثمار",
        "city": "",
        "source": "https://moin.gov.jo/",
        "group": "investment",
        "scope": "central"
      },
      {
        "id": "defense-central",
        "ministry": "defense",
        "name": "وزارة الدفاع",
        "city": "",
        "source": "https://pm.gov.jo/",
        "group": "defense",
        "scope": "central"
      },
      {
        "id": "cspd",
        "ministry": "interior",
        "name": "دائرة الأحوال المدنية والجوازات",
        "city": "",
        "source": "https://www.pm.gov.jo/AR/Pages/دليل_الوزارات_والدوائر_الحكومية",
        "group": "cspd",
        "scope": "central"
      },
      {
        "id": "dvld",
        "ministry": "interior",
        "name": "إدارة ترخيص السواقين والمركبات",
        "city": "",
        "source": "https://www.pm.gov.jo/AR/Pages/دليل_الوزارات_والدوائر_الحكومية",
        "group": "dvld",
        "scope": "central"
      },
      {
        "id": "foreigners",
        "ministry": "interior",
        "name": "مديرية الجنسية وشؤون الأجانب والاستثمار",
        "city": "",
        "source": "https://www.pm.gov.jo/AR/Pages/دليل_الوزارات_والدوائر_الحكومية",
        "group": "foreigners",
        "scope": "central"
      },
      {
        "id": "bridges",
        "ministry": "interior",
        "name": "مديرية المتابعة والتفتيش",
        "city": "",
        "source": "https://www.pm.gov.jo/AR/Pages/دليل_الوزارات_والدوائر_الحكومية",
        "group": "bridges",
        "scope": "central"
      },
      {
        "id": "dls",
        "ministry": "finance",
        "name": "دائرة الأراضي والمساحة",
        "city": "",
        "source": "https://www.pm.gov.jo/AR/Pages/دليل_الوزارات_والدوائر_الحكومية",
        "group": "dls",
        "scope": "central"
      },
      {
        "id": "tax",
        "ministry": "finance",
        "name": "دائرة ضريبة الدخل والمبيعات",
        "city": "",
        "source": "https://www.pm.gov.jo/AR/Pages/دليل_الوزارات_والدوائر_الحكومية",
        "group": "tax",
        "scope": "central"
      },
      {
        "id": "customs",
        "ministry": "finance",
        "name": "الجمارك الأردنية",
        "city": "",
        "source": "https://www.pm.gov.jo/AR/Pages/دليل_الوزارات_والدوائر_الحكومية",
        "group": "customs",
        "scope": "central"
      },
      {
        "id": "budget",
        "ministry": "finance",
        "name": "دائرة الموازنة العامة",
        "city": "",
        "source": "https://www.pm.gov.jo/AR/Pages/دليل_الوزارات_والدوائر_الحكومية",
        "group": "budget",
        "scope": "central"
      },
      {
        "id": "procurement",
        "ministry": "finance",
        "name": "دائرة المشتريات الحكومية",
        "city": "",
        "source": "https://www.pm.gov.jo/AR/Pages/دليل_الوزارات_والدوائر_الحكومية",
        "group": "procurement",
        "scope": "central"
      },
      {
        "id": "companies",
        "ministry": "industry",
        "name": "دائرة مراقبة الشركات",
        "city": "",
        "source": "https://www.pm.gov.jo/AR/Pages/دليل_الوزارات_والدوائر_الحكومية",
        "group": "companies",
        "scope": "central"
      },
      {
        "id": "trade",
        "ministry": "industry",
        "name": "مديرية السجل التجاري المركزي",
        "city": "",
        "source": "https://www.pm.gov.jo/AR/Pages/دليل_الوزارات_والدوائر_الحكومية",
        "group": "trade",
        "scope": "central"
      },
      {
        "id": "patents",
        "ministry": "industry",
        "name": "مديرية حماية الملكية الصناعية",
        "city": "",
        "source": "https://www.pm.gov.jo/AR/Pages/دليل_الوزارات_والدوائر_الحكومية",
        "group": "patents",
        "scope": "central"
      },
      {
        "id": "standards",
        "ministry": "industry",
        "name": "مؤسسة المواصفات والمقاييس الأردنية",
        "city": "",
        "source": "https://www.pm.gov.jo/AR/Pages/دليل_الوزارات_والدوائر_الحكومية",
        "group": "standards",
        "scope": "central"
      },
      {
        "id": "jedco",
        "ministry": "industry",
        "name": "المؤسسة الأردنية لتطوير المشاريع الاقتصادية",
        "city": "",
        "source": "https://www.pm.gov.jo/AR/Pages/دليل_الوزارات_والدوائر_الحكومية",
        "group": "jedco",
        "scope": "central"
      },
      {
        "id": "insurance",
        "ministry": "health",
        "name": "إدارة التأمين الصحي",
        "city": "",
        "source": "https://www.pm.gov.jo/AR/Pages/دليل_الوزارات_والدوائر_الحكومية",
        "group": "insurance",
        "scope": "central"
      },
      {
        "id": "jfda",
        "ministry": "health",
        "name": "المؤسسة العامة للغذاء والدواء",
        "city": "",
        "source": "https://www.pm.gov.jo/AR/Pages/دليل_الوزارات_والدوائر_الحكومية",
        "group": "jfda",
        "scope": "central"
      },
      {
        "id": "jmc",
        "ministry": "health",
        "name": "المجلس الطبي الأردني",
        "city": "",
        "source": "https://www.pm.gov.jo/AR/Pages/دليل_الوزارات_والدوائر_الحكومية",
        "group": "jmc",
        "scope": "central"
      },
      {
        "id": "hhc",
        "ministry": "health",
        "name": "المجلس الصحي العالي",
        "city": "",
        "source": "https://www.pm.gov.jo/AR/Pages/دليل_الوزارات_والدوائر_الحكومية",
        "group": "hhc",
        "scope": "central"
      },
      {
        "id": "equivalence",
        "ministry": "higher",
        "name": "مديرية الاعتراف ومعادلة الشهادات",
        "city": "",
        "source": "https://www.pm.gov.jo/AR/Pages/دليل_الوزارات_والدوائر_الحكومية",
        "group": "equivalence",
        "scope": "central"
      },
      {
        "id": "srf",
        "ministry": "higher",
        "name": "صندوق دعم البحث العلمي والابتكار",
        "city": "",
        "source": "https://www.pm.gov.jo/AR/Pages/دليل_الوزارات_والدوائر_الحكومية",
        "group": "srf",
        "scope": "central"
      },
      {
        "id": "social-security",
        "ministry": "labor",
        "name": "المؤسسة العامة للضمان الاجتماعي",
        "city": "",
        "source": "https://www.pm.gov.jo/AR/Pages/دليل_الوزارات_والدوائر_الحكومية",
        "group": "social-security",
        "scope": "central"
      },
      {
        "id": "vtc",
        "ministry": "labor",
        "name": "مؤسسة التدريب المهني",
        "city": "",
        "source": "https://www.pm.gov.jo/AR/Pages/دليل_الوزارات_والدوائر_الحكومية",
        "group": "vtc",
        "scope": "central"
      },
      {
        "id": "employment-fund",
        "ministry": "labor",
        "name": "صندوق التنمية والتشغيل",
        "city": "",
        "source": "https://www.pm.gov.jo/AR/Pages/دليل_الوزارات_والدوائر_الحكومية",
        "group": "employment-fund",
        "scope": "central"
      },
      {
        "id": "skills",
        "ministry": "labor",
        "name": "هيئة تنمية وتطوير المهارات المهنية والتقنية",
        "city": "",
        "source": "https://www.pm.gov.jo/AR/Pages/دليل_الوزارات_والدوائر_الحكومية",
        "group": "skills",
        "scope": "central"
      },
      {
        "id": "naf",
        "ministry": "social",
        "name": "صندوق المعونة الوطنية",
        "city": "",
        "source": "https://www.pm.gov.jo/AR/Pages/دليل_الوزارات_والدوائر_الحكومية",
        "group": "naf",
        "scope": "central"
      },
      {
        "id": "dpa",
        "ministry": "foreign",
        "name": "دائرة الشؤون الفلسطينية",
        "city": "",
        "source": "https://www.pm.gov.jo/AR/Pages/دليل_الوزارات_والدوائر_الحكومية",
        "group": "dpa",
        "scope": "central"
      },
      {
        "id": "diplomatic",
        "ministry": "foreign",
        "name": "المعهد الدبلوماسي الأردني",
        "city": "",
        "source": "https://www.pm.gov.jo/AR/Pages/دليل_الوزارات_والدوائر_الحكومية",
        "group": "diplomatic",
        "scope": "central"
      },
      {
        "id": "waj",
        "ministry": "water",
        "name": "سلطة المياه",
        "city": "",
        "source": "https://www.pm.gov.jo/AR/Pages/دليل_الوزارات_والدوائر_الحكومية",
        "group": "waj",
        "scope": "central"
      },
      {
        "id": "jva",
        "ministry": "water",
        "name": "سلطة وادي الأردن",
        "city": "",
        "source": "https://www.pm.gov.jo/AR/Pages/دليل_الوزارات_والدوائر_الحكومية",
        "group": "jva",
        "scope": "central"
      },
      {
        "id": "housing",
        "ministry": "works",
        "name": "المؤسسة العامة للإسكان والتطوير الحضري",
        "city": "",
        "source": "https://www.pm.gov.jo/AR/Pages/دليل_الوزارات_والدوائر_الحكومية",
        "group": "housing",
        "scope": "central"
      },
      {
        "id": "tenders",
        "ministry": "works",
        "name": "دائرة العطاءات الحكومية",
        "city": "",
        "source": "https://www.pm.gov.jo/AR/Pages/دليل_الوزارات_والدوائر_الحكومية",
        "group": "tenders",
        "scope": "central"
      },
      {
        "id": "land-transport",
        "ministry": "transport",
        "name": "هيئة تنظيم النقل البري",
        "city": "",
        "source": "https://www.pm.gov.jo/AR/Pages/دليل_الوزارات_والدوائر_الحكومية",
        "group": "land-transport",
        "scope": "central"
      },
      {
        "id": "maritime",
        "ministry": "transport",
        "name": "الهيئة البحرية الأردنية",
        "city": "",
        "source": "https://www.pm.gov.jo/AR/Pages/دليل_الوزارات_والدوائر_الحكومية",
        "group": "maritime",
        "scope": "central"
      },
      {
        "id": "aviation",
        "ministry": "transport",
        "name": "هيئة تنظيم الطيران المدني",
        "city": "",
        "source": "https://www.pm.gov.jo/AR/Pages/دليل_الوزارات_والدوائر_الحكومية",
        "group": "aviation",
        "scope": "central"
      },
      {
        "id": "jhr",
        "ministry": "transport",
        "name": "مؤسسة الخط الحديدي الحجازي الأردني",
        "city": "",
        "source": "https://www.pm.gov.jo/AR/Pages/دليل_الوزارات_والدوائر_الحكومية",
        "group": "jhr",
        "scope": "central"
      },
      {
        "id": "weather",
        "ministry": "transport",
        "name": "دائرة الأرصاد الجوية",
        "city": "",
        "source": "https://www.pm.gov.jo/AR/Pages/دليل_الوزارات_والدوائر_الحكومية",
        "group": "weather",
        "scope": "central"
      },
      {
        "id": "narc",
        "ministry": "agriculture",
        "name": "المركز الوطني للبحوث الزراعية",
        "city": "",
        "source": "https://www.pm.gov.jo/AR/Pages/دليل_الوزارات_والدوائر_الحكومية",
        "group": "narc",
        "scope": "central"
      },
      {
        "id": "credit-agri",
        "ministry": "agriculture",
        "name": "مؤسسة الإقراض الزراعي",
        "city": "",
        "source": "https://www.pm.gov.jo/AR/Pages/دليل_الوزارات_والدوائر_الحكومية",
        "group": "credit-agri",
        "scope": "central"
      },
      {
        "id": "cooperative",
        "ministry": "agriculture",
        "name": "المؤسسة التعاونية الأردنية",
        "city": "",
        "source": "https://www.pm.gov.jo/AR/Pages/دليل_الوزارات_والدوائر_الحكومية",
        "group": "cooperative",
        "scope": "central"
      },
      {
        "id": "hajj",
        "ministry": "awqaf",
        "name": "دائرة الحج والعمرة",
        "city": "",
        "source": "https://www.pm.gov.jo/AR/Pages/دليل_الوزارات_والدوائر_الحكومية",
        "group": "hajj",
        "scope": "central"
      },
      {
        "id": "zakat",
        "ministry": "awqaf",
        "name": "صندوق الزكاة",
        "city": "",
        "source": "https://www.pm.gov.jo/AR/Pages/دليل_الوزارات_والدوائر_الحكومية",
        "group": "zakat",
        "scope": "central"
      },
      {
        "id": "hajj-fund",
        "ministry": "awqaf",
        "name": "صندوق الحج",
        "city": "",
        "source": "https://www.pm.gov.jo/AR/Pages/دليل_الوزارات_والدوائر_الحكومية",
        "group": "hajj-fund",
        "scope": "central"
      },
      {
        "id": "library",
        "ministry": "culture",
        "name": "دائرة المكتبة الوطنية",
        "city": "",
        "source": "https://www.pm.gov.jo/AR/Pages/دليل_الوزارات_والدوائر_الحكومية",
        "group": "library",
        "scope": "central"
      },
      {
        "id": "municipality-bank",
        "ministry": "local",
        "name": "بنك تنمية المدن والقرى",
        "city": "",
        "source": "https://www.pm.gov.jo/AR/Pages/دليل_الوزارات_والدوائر_الحكومية",
        "group": "municipality-bank",
        "scope": "central"
      },
      {
        "id": "antiquities",
        "ministry": "tourism",
        "name": "دائرة الآثار العامة",
        "city": "",
        "source": "https://www.pm.gov.jo/AR/Pages/دليل_الوزارات_والدوائر_الحكومية",
        "group": "antiquities",
        "scope": "central"
      },
      {
        "id": "museum",
        "ministry": "tourism",
        "name": "متحف الأردن",
        "city": "",
        "source": "https://www.pm.gov.jo/AR/Pages/دليل_الوزارات_والدوائر_الحكومية",
        "group": "museum",
        "scope": "central"
      },
      {
        "id": "tourism-board",
        "ministry": "tourism",
        "name": "هيئة تنشيط السياحة",
        "city": "",
        "source": "https://www.pm.gov.jo/AR/Pages/دليل_الوزارات_والدوائر_الحكومية",
        "group": "tourism-board",
        "scope": "central"
      },
      {
        "id": "telecom",
        "ministry": "digital",
        "name": "هيئة تنظيم قطاع الاتصالات",
        "city": "",
        "source": "https://www.pm.gov.jo/AR/Pages/دليل_الوزارات_والدوائر_الحكومية",
        "group": "telecom",
        "scope": "central"
      },
      {
        "id": "postal-fund",
        "ministry": "digital",
        "name": "صندوق توفير البريد",
        "city": "",
        "source": "https://www.pm.gov.jo/AR/Pages/دليل_الوزارات_والدوائر_الحكومية",
        "group": "postal-fund",
        "scope": "central"
      },
      {
        "id": "statistics",
        "ministry": "planning",
        "name": "دائرة الإحصاءات العامة",
        "city": "",
        "source": "https://www.pm.gov.jo/AR/Pages/دليل_الوزارات_والدوائر_الحكومية",
        "group": "statistics",
        "scope": "central"
      },
      {
        "id": "geographic",
        "ministry": "defense",
        "name": "المركز الجغرافي الملكي الأردني",
        "city": "",
        "source": "https://www.pm.gov.jo/AR/Pages/دليل_الوزارات_والدوائر_الحكومية",
        "group": "geographic",
        "scope": "central"
      },
      {
        "id": "health-amman",
        "ministry": "health",
        "name": "مديرية صحة العاصمة",
        "city": "amman",
        "source": "https://www.moh.gov.jo/AR/List/_مديريات_الصحة",
        "group": "health",
        "scope": "local"
      },
      {
        "id": "health-irbid",
        "ministry": "health",
        "name": "مديرية صحة إربد",
        "city": "irbid",
        "source": "https://www.moh.gov.jo/AR/List/_مديريات_الصحة",
        "group": "health",
        "scope": "local"
      },
      {
        "id": "health-zarqa",
        "ministry": "health",
        "name": "مديرية صحة الزرقاء",
        "city": "zarqa",
        "source": "https://www.moh.gov.jo/AR/List/_مديريات_الصحة",
        "group": "health",
        "scope": "local"
      },
      {
        "id": "health-balqa",
        "ministry": "health",
        "name": "مديرية صحة البلقاء",
        "city": "balqa",
        "source": "https://www.moh.gov.jo/AR/List/_مديريات_الصحة",
        "group": "health",
        "scope": "local"
      },
      {
        "id": "health-ajloun",
        "ministry": "health",
        "name": "مديرية صحة عجلون",
        "city": "ajloun",
        "source": "https://www.moh.gov.jo/AR/List/_مديريات_الصحة",
        "group": "health",
        "scope": "local"
      },
      {
        "id": "health-jerash",
        "ministry": "health",
        "name": "مديرية صحة جرش",
        "city": "jerash",
        "source": "https://www.moh.gov.jo/AR/List/_مديريات_الصحة",
        "group": "health",
        "scope": "local"
      },
      {
        "id": "health-mafraq",
        "ministry": "health",
        "name": "مديرية صحة المفرق",
        "city": "mafraq",
        "source": "https://www.moh.gov.jo/AR/List/_مديريات_الصحة",
        "group": "health",
        "scope": "local"
      },
      {
        "id": "health-madaba",
        "ministry": "health",
        "name": "مديرية صحة مادبا",
        "city": "madaba",
        "source": "https://www.moh.gov.jo/AR/List/_مديريات_الصحة",
        "group": "health",
        "scope": "local"
      },
      {
        "id": "health-karak",
        "ministry": "health",
        "name": "مديرية صحة الكرك",
        "city": "karak",
        "source": "https://www.moh.gov.jo/AR/List/_مديريات_الصحة",
        "group": "health",
        "scope": "local"
      },
      {
        "id": "health-tafilah",
        "ministry": "health",
        "name": "مديرية صحة الطفيلة",
        "city": "tafilah",
        "source": "https://www.moh.gov.jo/AR/List/_مديريات_الصحة",
        "group": "health",
        "scope": "local"
      },
      {
        "id": "health-maan",
        "ministry": "health",
        "name": "مديرية صحة معان",
        "city": "maan",
        "source": "https://www.moh.gov.jo/AR/List/_مديريات_الصحة",
        "group": "health",
        "scope": "local"
      },
      {
        "id": "health-aqaba",
        "ministry": "health",
        "name": "مديرية صحة العقبة",
        "city": "aqaba",
        "source": "https://www.moh.gov.jo/AR/List/_مديريات_الصحة",
        "group": "health",
        "scope": "local"
      },
      {
        "id": "health-ramtha",
        "ministry": "health",
        "name": "مديرية صحة الرمثا",
        "city": "irbid",
        "source": "https://www.moh.gov.jo/AR/List/_مديريات_الصحة",
        "group": "health",
        "scope": "local"
      },
      {
        "id": "health-petra",
        "ministry": "health",
        "name": "مديرية صحة البتراء",
        "city": "maan",
        "source": "https://www.moh.gov.jo/AR/List/_مديريات_الصحة",
        "group": "health",
        "scope": "local"
      },
      {
        "id": "edu-amman-0",
        "ministry": "education",
        "name": "مديرية التربية والتعليم قصبة عمان",
        "city": "amman",
        "source": "https://www.moe.gov.jo/ar/directorates/1",
        "group": "education",
        "scope": "local"
      },
      {
        "id": "edu-amman-1",
        "ministry": "education",
        "name": "مديرية التربية والتعليم الجامعة",
        "city": "amman",
        "source": "https://www.moe.gov.jo/ar/directorates/1",
        "group": "education",
        "scope": "local"
      },
      {
        "id": "edu-amman-2",
        "ministry": "education",
        "name": "مديرية التربية والتعليم القويسمة",
        "city": "amman",
        "source": "https://www.moe.gov.jo/ar/directorates/1",
        "group": "education",
        "scope": "local"
      },
      {
        "id": "edu-amman-3",
        "ministry": "education",
        "name": "مديرية التربية والتعليم ماركا",
        "city": "amman",
        "source": "https://www.moe.gov.jo/ar/directorates/1",
        "group": "education",
        "scope": "local"
      },
      {
        "id": "edu-amman-4",
        "ministry": "education",
        "name": "مديرية التربية والتعليم وادي السير",
        "city": "amman",
        "source": "https://www.moe.gov.jo/ar/directorates/1",
        "group": "education",
        "scope": "local"
      },
      {
        "id": "edu-amman-5",
        "ministry": "education",
        "name": "مديرية التربية والتعليم الموقر",
        "city": "amman",
        "source": "https://www.moe.gov.jo/ar/directorates/1",
        "group": "education",
        "scope": "local"
      },
      {
        "id": "edu-amman-6",
        "ministry": "education",
        "name": "مديرية التربية والتعليم الجيزة",
        "city": "amman",
        "source": "https://www.moe.gov.jo/ar/directorates/1",
        "group": "education",
        "scope": "local"
      },
      {
        "id": "edu-amman-7",
        "ministry": "education",
        "name": "مديرية التربية والتعليم سحاب",
        "city": "amman",
        "source": "https://www.moe.gov.jo/ar/directorates/1",
        "group": "education",
        "scope": "local"
      },
      {
        "id": "edu-amman-8",
        "ministry": "education",
        "name": "مديرية التربية والتعليم ناعور",
        "city": "amman",
        "source": "https://www.moe.gov.jo/ar/directorates/1",
        "group": "education",
        "scope": "local"
      },
      {
        "id": "edu-irbid-0",
        "ministry": "education",
        "name": "مديرية التربية والتعليم قصبة إربد",
        "city": "irbid",
        "source": "https://www.moe.gov.jo/ar/directorates/1",
        "group": "education",
        "scope": "local"
      },
      {
        "id": "edu-irbid-1",
        "ministry": "education",
        "name": "مديرية التربية والتعليم بني كنانة",
        "city": "irbid",
        "source": "https://www.moe.gov.jo/ar/directorates/1",
        "group": "education",
        "scope": "local"
      },
      {
        "id": "edu-irbid-2",
        "ministry": "education",
        "name": "مديرية التربية والتعليم بني عبيد",
        "city": "irbid",
        "source": "https://www.moe.gov.jo/ar/directorates/1",
        "group": "education",
        "scope": "local"
      },
      {
        "id": "edu-irbid-3",
        "ministry": "education",
        "name": "مديرية التربية والتعليم الطيبة والوسطية",
        "city": "irbid",
        "source": "https://www.moe.gov.jo/ar/directorates/1",
        "group": "education",
        "scope": "local"
      },
      {
        "id": "edu-irbid-4",
        "ministry": "education",
        "name": "مديرية التربية والتعليم الرمثا",
        "city": "irbid",
        "source": "https://www.moe.gov.jo/ar/directorates/1",
        "group": "education",
        "scope": "local"
      },
      {
        "id": "edu-irbid-5",
        "ministry": "education",
        "name": "مديرية التربية والتعليم الكورة",
        "city": "irbid",
        "source": "https://www.moe.gov.jo/ar/directorates/1",
        "group": "education",
        "scope": "local"
      },
      {
        "id": "edu-irbid-6",
        "ministry": "education",
        "name": "مديرية التربية والتعليم الأغوار الشمالية",
        "city": "irbid",
        "source": "https://www.moe.gov.jo/ar/directorates/1",
        "group": "education",
        "scope": "local"
      },
      {
        "id": "edu-irbid-7",
        "ministry": "education",
        "name": "مديرية التربية والتعليم المزار الشمالي",
        "city": "irbid",
        "source": "https://www.moe.gov.jo/ar/directorates/1",
        "group": "education",
        "scope": "local"
      },
      {
        "id": "edu-mafraq-0",
        "ministry": "education",
        "name": "مديرية التربية والتعليم قصبة المفرق",
        "city": "mafraq",
        "source": "https://www.moe.gov.jo/ar/directorates/1",
        "group": "education",
        "scope": "local"
      },
      {
        "id": "edu-mafraq-1",
        "ministry": "education",
        "name": "مديرية التربية والتعليم البادية الشمالية الغربية",
        "city": "mafraq",
        "source": "https://www.moe.gov.jo/ar/directorates/1",
        "group": "education",
        "scope": "local"
      },
      {
        "id": "edu-mafraq-2",
        "ministry": "education",
        "name": "مديرية التربية والتعليم البادية الشمالية الشرقية",
        "city": "mafraq",
        "source": "https://www.moe.gov.jo/ar/directorates/1",
        "group": "education",
        "scope": "local"
      },
      {
        "id": "edu-jerash-0",
        "ministry": "education",
        "name": "مديرية التربية والتعليم جرش",
        "city": "jerash",
        "source": "https://www.moe.gov.jo/ar/directorates/1",
        "group": "education",
        "scope": "local"
      },
      {
        "id": "edu-ajloun-0",
        "ministry": "education",
        "name": "مديرية التربية والتعليم عجلون",
        "city": "ajloun",
        "source": "https://www.moe.gov.jo/ar/directorates/1",
        "group": "education",
        "scope": "local"
      },
      {
        "id": "edu-zarqa-0",
        "ministry": "education",
        "name": "مديرية التربية والتعليم الزرقاء الأولى",
        "city": "zarqa",
        "source": "https://www.moe.gov.jo/ar/directorates/1",
        "group": "education",
        "scope": "local"
      },
      {
        "id": "edu-zarqa-1",
        "ministry": "education",
        "name": "مديرية التربية والتعليم الزرقاء الثانية",
        "city": "zarqa",
        "source": "https://www.moe.gov.jo/ar/directorates/1",
        "group": "education",
        "scope": "local"
      },
      {
        "id": "edu-zarqa-2",
        "ministry": "education",
        "name": "مديرية التربية والتعليم الرصيفة",
        "city": "zarqa",
        "source": "https://www.moe.gov.jo/ar/directorates/1",
        "group": "education",
        "scope": "local"
      },
      {
        "id": "edu-balqa-0",
        "ministry": "education",
        "name": "مديرية التربية والتعليم السلط",
        "city": "balqa",
        "source": "https://www.moe.gov.jo/ar/directorates/1",
        "group": "education",
        "scope": "local"
      },
      {
        "id": "edu-balqa-1",
        "ministry": "education",
        "name": "مديرية التربية والتعليم عين الباشا",
        "city": "balqa",
        "source": "https://www.moe.gov.jo/ar/directorates/1",
        "group": "education",
        "scope": "local"
      },
      {
        "id": "edu-balqa-2",
        "ministry": "education",
        "name": "مديرية التربية والتعليم دير علا",
        "city": "balqa",
        "source": "https://www.moe.gov.jo/ar/directorates/1",
        "group": "education",
        "scope": "local"
      },
      {
        "id": "edu-balqa-3",
        "ministry": "education",
        "name": "مديرية التربية والتعليم الشونة الجنوبية",
        "city": "balqa",
        "source": "https://www.moe.gov.jo/ar/directorates/1",
        "group": "education",
        "scope": "local"
      },
      {
        "id": "edu-madaba-0",
        "ministry": "education",
        "name": "مديرية التربية والتعليم مادبا",
        "city": "madaba",
        "source": "https://www.moe.gov.jo/ar/directorates/1",
        "group": "education",
        "scope": "local"
      },
      {
        "id": "edu-madaba-1",
        "ministry": "education",
        "name": "مديرية التربية والتعليم ذيبان",
        "city": "madaba",
        "source": "https://www.moe.gov.jo/ar/directorates/1",
        "group": "education",
        "scope": "local"
      },
      {
        "id": "edu-karak-0",
        "ministry": "education",
        "name": "مديرية التربية والتعليم قصبة الكرك",
        "city": "karak",
        "source": "https://www.moe.gov.jo/ar/directorates/1",
        "group": "education",
        "scope": "local"
      },
      {
        "id": "edu-karak-1",
        "ministry": "education",
        "name": "مديرية التربية والتعليم القصر",
        "city": "karak",
        "source": "https://www.moe.gov.jo/ar/directorates/1",
        "group": "education",
        "scope": "local"
      },
      {
        "id": "edu-karak-2",
        "ministry": "education",
        "name": "مديرية التربية والتعليم المزار الجنوبي",
        "city": "karak",
        "source": "https://www.moe.gov.jo/ar/directorates/1",
        "group": "education",
        "scope": "local"
      },
      {
        "id": "edu-karak-3",
        "ministry": "education",
        "name": "مديرية التربية والتعليم الأغوار الجنوبية",
        "city": "karak",
        "source": "https://www.moe.gov.jo/ar/directorates/1",
        "group": "education",
        "scope": "local"
      },
      {
        "id": "edu-tafilah-0",
        "ministry": "education",
        "name": "مديرية التربية والتعليم الطفيلة",
        "city": "tafilah",
        "source": "https://www.moe.gov.jo/ar/directorates/1",
        "group": "education",
        "scope": "local"
      },
      {
        "id": "edu-tafilah-1",
        "ministry": "education",
        "name": "مديرية التربية والتعليم بصيرا",
        "city": "tafilah",
        "source": "https://www.moe.gov.jo/ar/directorates/1",
        "group": "education",
        "scope": "local"
      },
      {
        "id": "edu-maan-0",
        "ministry": "education",
        "name": "مديرية التربية والتعليم معان",
        "city": "maan",
        "source": "https://www.moe.gov.jo/ar/directorates/1",
        "group": "education",
        "scope": "local"
      },
      {
        "id": "edu-maan-1",
        "ministry": "education",
        "name": "مديرية التربية والتعليم الشوبك",
        "city": "maan",
        "source": "https://www.moe.gov.jo/ar/directorates/1",
        "group": "education",
        "scope": "local"
      },
      {
        "id": "edu-maan-2",
        "ministry": "education",
        "name": "مديرية التربية والتعليم البتراء",
        "city": "maan",
        "source": "https://www.moe.gov.jo/ar/directorates/1",
        "group": "education",
        "scope": "local"
      },
      {
        "id": "edu-maan-3",
        "ministry": "education",
        "name": "مديرية التربية والتعليم البادية الجنوبية",
        "city": "maan",
        "source": "https://www.moe.gov.jo/ar/directorates/1",
        "group": "education",
        "scope": "local"
      },
      {
        "id": "edu-aqaba-0",
        "ministry": "education",
        "name": "مديرية التربية والتعليم العقبة",
        "city": "aqaba",
        "source": "https://www.moe.gov.jo/ar/directorates/1",
        "group": "education",
        "scope": "local"
      },
      {
        "id": "cspd-amman-0",
        "ministry": "interior",
        "name": "مكتب أحوال وجوازات صويلح",
        "city": "amman",
        "source": "https://www.cspd.gov.jo/Ar/NewsDetails/الأحوال_المدنية_تفتح_مكاتب_عدة_أيام_السبت_حتى_إشعار_آخر",
        "group": "cspd",
        "scope": "local"
      },
      {
        "id": "cspd-amman-1",
        "ministry": "interior",
        "name": "مكتب أحوال وجوازات وادي السير",
        "city": "amman",
        "source": "https://www.cspd.gov.jo/Ar/NewsDetails/الأحوال_المدنية_تفتح_مكاتب_عدة_أيام_السبت_حتى_إشعار_آخر",
        "group": "cspd",
        "scope": "local"
      },
      {
        "id": "cspd-amman-2",
        "ministry": "interior",
        "name": "مكتب أحوال وجوازات الأشرفية",
        "city": "amman",
        "source": "https://www.cspd.gov.jo/Ar/NewsDetails/الأحوال_المدنية_تفتح_مكاتب_عدة_أيام_السبت_حتى_إشعار_آخر",
        "group": "cspd",
        "scope": "local"
      },
      {
        "id": "cspd-amman-3",
        "ministry": "interior",
        "name": "مكتب أحوال وجوازات ناعور",
        "city": "amman",
        "source": "https://www.cspd.gov.jo/Ar/NewsDetails/الأحوال_المدنية_تفتح_مكاتب_عدة_أيام_السبت_حتى_إشعار_آخر",
        "group": "cspd",
        "scope": "local"
      },
      {
        "id": "cspd-amman-4",
        "ministry": "interior",
        "name": "مكتب أحوال وجوازات تلاع العلي",
        "city": "amman",
        "source": "https://www.cspd.gov.jo/Ar/NewsDetails/الأحوال_المدنية_تفتح_مكاتب_عدة_أيام_السبت_حتى_إشعار_آخر",
        "group": "cspd",
        "scope": "local"
      },
      {
        "id": "cspd-amman-5",
        "ministry": "interior",
        "name": "مكتب أحوال وجوازات جنوب عمان",
        "city": "amman",
        "source": "https://www.cspd.gov.jo/Ar/NewsDetails/الأحوال_المدنية_تفتح_مكاتب_عدة_أيام_السبت_حتى_إشعار_آخر",
        "group": "cspd",
        "scope": "local"
      },
      {
        "id": "cspd-amman-6",
        "ministry": "interior",
        "name": "مكتب أحوال وجوازات حي نزال",
        "city": "amman",
        "source": "https://www.cspd.gov.jo/Ar/NewsDetails/الأحوال_المدنية_تفتح_مكاتب_عدة_أيام_السبت_حتى_إشعار_آخر",
        "group": "cspd",
        "scope": "local"
      },
      {
        "id": "cspd-amman-7",
        "ministry": "interior",
        "name": "مكتب أحوال وجوازات عمان الغربية",
        "city": "amman",
        "source": "https://www.cspd.gov.jo/Ar/NewsDetails/الأحوال_المدنية_تفتح_مكاتب_عدة_أيام_السبت_حتى_إشعار_آخر",
        "group": "cspd",
        "scope": "local"
      },
      {
        "id": "cspd-irbid-0",
        "ministry": "interior",
        "name": "مديرية أحوال وجوازات إربد",
        "city": "irbid",
        "source": "https://www.cspd.gov.jo/Ar/NewsDetails/الأحوال_المدنية_تفتح_مكاتب_عدة_أيام_السبت_حتى_إشعار_آخر",
        "group": "cspd",
        "scope": "local"
      },
      {
        "id": "cspd-zarqa-0",
        "ministry": "interior",
        "name": "مديرية أحوال وجوازات الزرقاء",
        "city": "zarqa",
        "source": "https://www.cspd.gov.jo/Ar/NewsDetails/الأحوال_المدنية_تفتح_مكاتب_عدة_أيام_السبت_حتى_إشعار_آخر",
        "group": "cspd",
        "scope": "local"
      },
      {
        "id": "cspd-zarqa-1",
        "ministry": "interior",
        "name": "مكتب أحوال وجوازات الرصيفة",
        "city": "zarqa",
        "source": "https://www.cspd.gov.jo/Ar/NewsDetails/الأحوال_المدنية_تفتح_مكاتب_عدة_أيام_السبت_حتى_إشعار_آخر",
        "group": "cspd",
        "scope": "local"
      },
      {
        "id": "cspd-zarqa-2",
        "ministry": "interior",
        "name": "مكتب أحوال وجوازات الزرقاء الغربية",
        "city": "zarqa",
        "source": "https://www.cspd.gov.jo/Ar/NewsDetails/الأحوال_المدنية_تفتح_مكاتب_عدة_أيام_السبت_حتى_إشعار_آخر",
        "group": "cspd",
        "scope": "local"
      },
      {
        "id": "cspd-balqa-0",
        "ministry": "interior",
        "name": "مكتب أحوال وجوازات السلط",
        "city": "balqa",
        "source": "https://www.cspd.gov.jo/Ar/NewsDetails/الأحوال_المدنية_تفتح_مكاتب_عدة_أيام_السبت_حتى_إشعار_آخر",
        "group": "cspd",
        "scope": "local"
      },
      {
        "id": "cspd-balqa-1",
        "ministry": "interior",
        "name": "مكتب أحوال وجوازات الفحيص",
        "city": "balqa",
        "source": "https://www.cspd.gov.jo/Ar/NewsDetails/الأحوال_المدنية_تفتح_مكاتب_عدة_أيام_السبت_حتى_إشعار_آخر",
        "group": "cspd",
        "scope": "local"
      },
      {
        "id": "dls-amman-0",
        "ministry": "finance",
        "name": "مديرية تسجيل أراضي جنوب عمان",
        "city": "amman",
        "source": "https://www.dls.gov.jo/Ar/NewsDetails/الأراضي__توقف_استقبال_طلبات_البيع_يدويا_في_العاصمة_من_صباح_يوم_غد",
        "group": "dls",
        "scope": "local"
      },
      {
        "id": "dls-amman-1",
        "ministry": "finance",
        "name": "مديرية تسجيل أراضي شمال عمان",
        "city": "amman",
        "source": "https://www.dls.gov.jo/Ar/NewsDetails/الأراضي__توقف_استقبال_طلبات_البيع_يدويا_في_العاصمة_من_صباح_يوم_غد",
        "group": "dls",
        "scope": "local"
      },
      {
        "id": "dls-amman-2",
        "ministry": "finance",
        "name": "مديرية تسجيل أراضي وسط عمان",
        "city": "amman",
        "source": "https://www.dls.gov.jo/Ar/NewsDetails/الأراضي__توقف_استقبال_طلبات_البيع_يدويا_في_العاصمة_من_صباح_يوم_غد",
        "group": "dls",
        "scope": "local"
      },
      {
        "id": "dls-amman-3",
        "ministry": "finance",
        "name": "مديرية تسجيل أراضي شرق عمان",
        "city": "amman",
        "source": "https://www.dls.gov.jo/Ar/NewsDetails/الأراضي__توقف_استقبال_طلبات_البيع_يدويا_في_العاصمة_من_صباح_يوم_غد",
        "group": "dls",
        "scope": "local"
      },
      {
        "id": "dls-amman-4",
        "ministry": "finance",
        "name": "مديرية تسجيل أراضي غرب عمان",
        "city": "amman",
        "source": "https://www.dls.gov.jo/Ar/NewsDetails/الأراضي__توقف_استقبال_طلبات_البيع_يدويا_في_العاصمة_من_صباح_يوم_غد",
        "group": "dls",
        "scope": "local"
      },
      {
        "id": "dls-amman-5",
        "ministry": "finance",
        "name": "مديرية تسجيل أراضي ناعور",
        "city": "amman",
        "source": "https://www.dls.gov.jo/Ar/NewsDetails/الأراضي__توقف_استقبال_طلبات_البيع_يدويا_في_العاصمة_من_صباح_يوم_غد",
        "group": "dls",
        "scope": "local"
      },
      {
        "id": "dls-amman-6",
        "ministry": "finance",
        "name": "مديرية تسجيل أراضي الموقر",
        "city": "amman",
        "source": "https://www.dls.gov.jo/Ar/NewsDetails/الأراضي__توقف_استقبال_طلبات_البيع_يدويا_في_العاصمة_من_صباح_يوم_غد",
        "group": "dls",
        "scope": "local"
      },
      {
        "id": "dvld-west-irbid",
        "ministry": "interior",
        "name": "قسم ترخيص غرب إربد",
        "city": "irbid",
        "source": "https://www.dvld.gov.jo/AR/Pages/مشروع_الحوكمة_الالكترونية",
        "group": "dvld",
        "scope": "local"
      },
      {
        "id": "dvld-west-amman",
        "ministry": "interior",
        "name": "قسم ترخيص غرب عمان",
        "city": "amman",
        "source": "https://www.dvld.gov.jo/AR/Pages/مشروع_الحوكمة_الالكترونية",
        "group": "dvld",
        "scope": "local"
      },
      {
        "id": "dvld-balqa",
        "ministry": "interior",
        "name": "قسم ترخيص البلقاء",
        "city": "balqa",
        "source": "https://www.dvld.gov.jo/AR/Pages/مشروع_الحوكمة_الالكترونية",
        "group": "dvld",
        "scope": "local"
      },
      {
        "id": "dvld-bani-kenana",
        "ministry": "interior",
        "name": "محطة ترخيص بني كنانة",
        "city": "irbid",
        "source": "https://www.dvld.gov.jo/Ar/NewsDetails/افتتاح_محطة_ترخيص_بني_كنانة",
        "group": "dvld",
        "scope": "local"
      },
      {
        "id": "dvld-south-ghor",
        "ministry": "interior",
        "name": "قسم ترخيص الأغوار الجنوبية",
        "city": "karak",
        "source": "https://www.dvld.gov.jo/AR/Pages/التطور_التاريخي_للإدارة",
        "group": "dvld",
        "scope": "local"
      },
      {
        "id": "dls-irbid",
        "ministry": "finance",
        "name": "مديرية تسجيل أراضي إربد",
        "city": "irbid",
        "source": "https://www.dls.gov.jo/Ar/NewsDetails/اطلاق_خدمة_البيع_الإلكتروني_في_أراضي_الزرقاء_وإربد",
        "group": "dls",
        "scope": "local"
      },
      {
        "id": "dls-zarqa",
        "ministry": "finance",
        "name": "مديرية تسجيل أراضي الزرقاء",
        "city": "zarqa",
        "source": "https://www.dls.gov.jo/Ar/NewsDetails/اطلاق_خدمة_البيع_الإلكتروني_في_أراضي_الزرقاء_وإربد",
        "group": "dls",
        "scope": "local"
      },
      {
        "id": "dls-aqaba",
        "ministry": "finance",
        "name": "مديرية تسجيل أراضي العقبة",
        "city": "aqaba",
        "source": "https://www.dls.gov.jo/Ar/NewsDetails/اطلاق_خدمة_البيع_الإلكتروني_في_أراضي_الزرقاء_وإربد",
        "group": "dls",
        "scope": "local"
      }
    ],
    "services": [
      {
        "id": "cspd-1",
        "group": "cspd",
        "name": "إصدار بطاقة شخصية ذكية",
        "source": "https://www.cspd.gov.jo/Default/Ar"
      },
      {
        "id": "cspd-2",
        "group": "cspd",
        "name": "تجديد البطاقة الشخصية",
        "source": "https://www.cspd.gov.jo/Default/Ar"
      },
      {
        "id": "cspd-3",
        "group": "cspd",
        "name": "إصدار بطاقة شخصية بدل فاقد",
        "source": "https://www.cspd.gov.jo/Default/Ar"
      },
      {
        "id": "cspd-4",
        "group": "cspd",
        "name": "إصدار بطاقة شخصية بدل تالف",
        "source": "https://www.cspd.gov.jo/Default/Ar"
      },
      {
        "id": "cspd-5",
        "group": "cspd",
        "name": "إصدار جواز سفر لأول مرة",
        "source": "https://www.cspd.gov.jo/Default/Ar"
      },
      {
        "id": "cspd-6",
        "group": "cspd",
        "name": "تجديد جواز السفر",
        "source": "https://www.cspd.gov.jo/Default/Ar"
      },
      {
        "id": "cspd-7",
        "group": "cspd",
        "name": "إصدار جواز سفر بدل فاقد",
        "source": "https://www.cspd.gov.jo/Default/Ar"
      },
      {
        "id": "cspd-8",
        "group": "cspd",
        "name": "إصدار جواز سفر بدل تالف",
        "source": "https://www.cspd.gov.jo/Default/Ar"
      },
      {
        "id": "cspd-9",
        "group": "cspd",
        "name": "إصدار دفتر عائلة",
        "source": "https://www.cspd.gov.jo/Default/Ar"
      },
      {
        "id": "cspd-10",
        "group": "cspd",
        "name": "إصدار دفتر عائلة بدل فاقد",
        "source": "https://www.cspd.gov.jo/Default/Ar"
      },
      {
        "id": "cspd-11",
        "group": "cspd",
        "name": "إصدار شهادة ميلاد",
        "source": "https://www.cspd.gov.jo/Default/Ar"
      },
      {
        "id": "cspd-12",
        "group": "cspd",
        "name": "إصدار شهادة وفاة",
        "source": "https://www.cspd.gov.jo/Default/Ar"
      },
      {
        "id": "cspd-13",
        "group": "cspd",
        "name": "إصدار شهادة زواج",
        "source": "https://www.cspd.gov.jo/Default/Ar"
      },
      {
        "id": "cspd-14",
        "group": "cspd",
        "name": "إصدار شهادة طلاق",
        "source": "https://www.cspd.gov.jo/Default/Ar"
      },
      {
        "id": "cspd-15",
        "group": "cspd",
        "name": "تسجيل واقعة ولادة",
        "source": "https://www.cspd.gov.jo/Default/Ar"
      },
      {
        "id": "cspd-16",
        "group": "cspd",
        "name": "تسجيل واقعة وفاة",
        "source": "https://www.cspd.gov.jo/Default/Ar"
      },
      {
        "id": "dvld-1",
        "group": "dvld",
        "name": "تجديد رخصة مركبة",
        "source": "https://www.dvld.gov.jo/AR/List/خدمات_الالكترونية"
      },
      {
        "id": "dvld-2",
        "group": "dvld",
        "name": "نقل ملكية مركبة",
        "source": "https://www.dvld.gov.jo/AR/List/خدمات_الالكترونية"
      },
      {
        "id": "dvld-3",
        "group": "dvld",
        "name": "إصدار رخصة سواقين بدل تالف",
        "source": "https://www.dvld.gov.jo/AR/List/خدمات_الالكترونية"
      },
      {
        "id": "dvld-4",
        "group": "dvld",
        "name": "إصدار رخصة سواقين بدل فاقد",
        "source": "https://www.dvld.gov.jo/AR/List/خدمات_الالكترونية"
      },
      {
        "id": "dvld-5",
        "group": "dvld",
        "name": "تجديد رخصة سواقين",
        "source": "https://www.dvld.gov.jo/AR/List/خدمات_الالكترونية"
      },
      {
        "id": "dvld-6",
        "group": "dvld",
        "name": "الحصول على مشروحات رخصة سواقين",
        "source": "https://www.dvld.gov.jo/AR/List/خدمات_الالكترونية"
      },
      {
        "id": "dvld-7",
        "group": "dvld",
        "name": "شطب مركبة",
        "source": "https://www.dvld.gov.jo/AR/List/خدمات_الالكترونية"
      },
      {
        "id": "dvld-8",
        "group": "dvld",
        "name": "تغيير لون مركبة",
        "source": "https://www.dvld.gov.jo/AR/List/خدمات_الالكترونية"
      },
      {
        "id": "dvld-9",
        "group": "dvld",
        "name": "إصدار رخصة مركبة بدل تالف",
        "source": "https://www.dvld.gov.jo/AR/List/خدمات_الالكترونية"
      },
      {
        "id": "dvld-10",
        "group": "dvld",
        "name": "إصدار رخصة مركبة بدل فاقد",
        "source": "https://www.dvld.gov.jo/AR/List/خدمات_الالكترونية"
      },
      {
        "id": "foreigners-1",
        "group": "foreigners",
        "name": "تأشيرة زيارة",
        "source": "https://moi.gov.jo/Ar/Pages/الطلبات_الالكترونية_للتأشيرات_والاقامات"
      },
      {
        "id": "foreigners-2",
        "group": "foreigners",
        "name": "تأشيرة عمل",
        "source": "https://moi.gov.jo/Ar/Pages/الطلبات_الالكترونية_للتأشيرات_والاقامات"
      },
      {
        "id": "foreigners-3",
        "group": "foreigners",
        "name": "تأشيرة دراسة",
        "source": "https://moi.gov.jo/Ar/Pages/الطلبات_الالكترونية_للتأشيرات_والاقامات"
      },
      {
        "id": "foreigners-4",
        "group": "foreigners",
        "name": "إقامة سنوية",
        "source": "https://moi.gov.jo/Ar/Pages/الطلبات_الالكترونية_للتأشيرات_والاقامات"
      },
      {
        "id": "foreigners-5",
        "group": "foreigners",
        "name": "تجديد إقامة سنوية",
        "source": "https://moi.gov.jo/Ar/Pages/الطلبات_الالكترونية_للتأشيرات_والاقامات"
      },
      {
        "id": "foreigners-6",
        "group": "foreigners",
        "name": "تمديد إقامة مؤقتة",
        "source": "https://moi.gov.jo/Ar/Pages/الطلبات_الالكترونية_للتأشيرات_والاقامات"
      },
      {
        "id": "foreigners-7",
        "group": "foreigners",
        "name": "طلب الجنسية لزوجة أو أرملة أردني",
        "source": "https://moi.gov.jo/Ar/Pages/الطلبات_الالكترونية_للتأشيرات_والاقامات"
      },
      {
        "id": "foreigners-8",
        "group": "foreigners",
        "name": "إلغاء قرار الإبعاد",
        "source": "https://moi.gov.jo/Ar/Pages/الطلبات_الالكترونية_للتأشيرات_والاقامات"
      },
      {
        "id": "foreigners-9",
        "group": "foreigners",
        "name": "استكمال إجراءات عقد الزواج",
        "source": "https://moi.gov.jo/Ar/Pages/الطلبات_الالكترونية_للتأشيرات_والاقامات"
      },
      {
        "id": "foreigners-10",
        "group": "foreigners",
        "name": "إصدار وثيقة سفر اضطرارية",
        "source": "https://moi.gov.jo/Ar/Pages/الطلبات_الالكترونية_للتأشيرات_والاقامات"
      },
      {
        "id": "bridges-1",
        "group": "bridges",
        "name": "تجديد إقامة حملة البطاقة الخضراء",
        "source": "https://moi.gov.jo/Ar/Pages/الطلبات_الالكترونية_للتأشيرات_والاقامات"
      },
      {
        "id": "bridges-2",
        "group": "bridges",
        "name": "إصدار إقامة حملة البطاقة الزرقاء",
        "source": "https://moi.gov.jo/Ar/Pages/الطلبات_الالكترونية_للتأشيرات_والاقامات"
      },
      {
        "id": "bridges-3",
        "group": "bridges",
        "name": "استبدال بطاقة إحصاءات الجسور",
        "source": "https://moi.gov.jo/Ar/Pages/الطلبات_الالكترونية_للتأشيرات_والاقامات"
      },
      {
        "id": "bridges-4",
        "group": "bridges",
        "name": "تمديد الإقامة المؤقتة",
        "source": "https://moi.gov.jo/Ar/Pages/الطلبات_الالكترونية_للتأشيرات_والاقامات"
      },
      {
        "id": "bridges-5",
        "group": "bridges",
        "name": "الموافقة على الدراسة في مدارس المملكة",
        "source": "https://moi.gov.jo/Ar/Pages/الطلبات_الالكترونية_للتأشيرات_والاقامات"
      },
      {
        "id": "dls-1",
        "group": "dls",
        "name": "إصدار سند تسجيل",
        "source": "https://dls.gov.jo/Ar/Modules/FAQ"
      },
      {
        "id": "dls-2",
        "group": "dls",
        "name": "إصدار مخطط أراضي",
        "source": "https://dls.gov.jo/Ar/Modules/FAQ"
      },
      {
        "id": "dls-3",
        "group": "dls",
        "name": "طلب بيع عقار",
        "source": "https://dls.gov.jo/Ar/Modules/FAQ"
      },
      {
        "id": "dls-4",
        "group": "dls",
        "name": "نقل ملكية عقار",
        "source": "https://dls.gov.jo/Ar/Modules/FAQ"
      },
      {
        "id": "dls-5",
        "group": "dls",
        "name": "إضافة الرقم الوطني للملكية العقارية",
        "source": "https://dls.gov.jo/Ar/Modules/FAQ"
      },
      {
        "id": "dls-6",
        "group": "dls",
        "name": "معاملة انتقال بالإرث",
        "source": "https://dls.gov.jo/Ar/Modules/FAQ"
      },
      {
        "id": "dls-7",
        "group": "dls",
        "name": "طلب إزالة الشيوع",
        "source": "https://dls.gov.jo/Ar/Modules/FAQ"
      },
      {
        "id": "dls-8",
        "group": "dls",
        "name": "تصحيح بيانات عقارية",
        "source": "https://dls.gov.jo/Ar/Modules/FAQ"
      },
      {
        "id": "tax-1",
        "group": "tax",
        "name": "التسجيل في ضريبة الدخل",
        "source": "https://istd.gov.jo/"
      },
      {
        "id": "tax-2",
        "group": "tax",
        "name": "التسجيل في ضريبة المبيعات",
        "source": "https://istd.gov.jo/"
      },
      {
        "id": "tax-3",
        "group": "tax",
        "name": "تقديم إقرار ضريبة الدخل",
        "source": "https://istd.gov.jo/"
      },
      {
        "id": "tax-4",
        "group": "tax",
        "name": "طلب براءة ذمة ضريبية",
        "source": "https://istd.gov.jo/"
      },
      {
        "id": "tax-5",
        "group": "tax",
        "name": "تحديث بيانات المكلف",
        "source": "https://istd.gov.jo/"
      },
      {
        "id": "companies-1",
        "group": "companies",
        "name": "تسجيل شركة ذات مسؤولية محدودة",
        "source": "https://form.jordan.gov.jo/wps/portal/Home/publishEservices?lang=ar"
      },
      {
        "id": "companies-2",
        "group": "companies",
        "name": "تسجيل شركة تضامن",
        "source": "https://form.jordan.gov.jo/wps/portal/Home/publishEservices?lang=ar"
      },
      {
        "id": "companies-3",
        "group": "companies",
        "name": "تسجيل شركة توصية بسيطة",
        "source": "https://form.jordan.gov.jo/wps/portal/Home/publishEservices?lang=ar"
      },
      {
        "id": "companies-4",
        "group": "companies",
        "name": "تعديل بيانات شركة",
        "source": "https://form.jordan.gov.jo/wps/portal/Home/publishEservices?lang=ar"
      },
      {
        "id": "companies-5",
        "group": "companies",
        "name": "استخراج شهادة تسجيل شركة",
        "source": "https://form.jordan.gov.jo/wps/portal/Home/publishEservices?lang=ar"
      },
      {
        "id": "companies-6",
        "group": "companies",
        "name": "استخراج وثائق شركة",
        "source": "https://form.jordan.gov.jo/wps/portal/Home/publishEservices?lang=ar"
      },
      {
        "id": "companies-7",
        "group": "companies",
        "name": "تحديث بيانات شركة",
        "source": "https://form.jordan.gov.jo/wps/portal/Home/publishEservices?lang=ar"
      },
      {
        "id": "trade-1",
        "group": "trade",
        "name": "تسجيل مؤسسة فردية",
        "source": "https://www.mit.gov.jo/Ar/Modules/FAQ"
      },
      {
        "id": "trade-2",
        "group": "trade",
        "name": "تسجيل اسم تجاري",
        "source": "https://www.mit.gov.jo/Ar/Modules/FAQ"
      },
      {
        "id": "trade-3",
        "group": "trade",
        "name": "تجديد سجل تجاري",
        "source": "https://www.mit.gov.jo/Ar/Modules/FAQ"
      },
      {
        "id": "trade-4",
        "group": "trade",
        "name": "تعديل بيانات السجل التجاري",
        "source": "https://www.mit.gov.jo/Ar/Modules/FAQ"
      },
      {
        "id": "trade-5",
        "group": "trade",
        "name": "استخراج نسخة سجل تجاري",
        "source": "https://www.mit.gov.jo/Ar/Modules/FAQ"
      },
      {
        "id": "patents-1",
        "group": "patents",
        "name": "تسجيل علامة تجارية",
        "source": "https://ippd.mit.gov.jo/"
      },
      {
        "id": "patents-2",
        "group": "patents",
        "name": "تجديد علامة تجارية",
        "source": "https://ippd.mit.gov.jo/"
      },
      {
        "id": "patents-3",
        "group": "patents",
        "name": "تسجيل براءة اختراع",
        "source": "https://ippd.mit.gov.jo/"
      },
      {
        "id": "patents-4",
        "group": "patents",
        "name": "تسجيل رسم أو نموذج صناعي",
        "source": "https://ippd.mit.gov.jo/"
      },
      {
        "id": "standards-1",
        "group": "standards",
        "name": "طلب استشارة فنية",
        "source": "https://eservice.jsmo.gov.jo/"
      },
      {
        "id": "standards-2",
        "group": "standards",
        "name": "الموافقة على المركبات الكهربائية",
        "source": "https://eservice.jsmo.gov.jo/"
      },
      {
        "id": "education-1",
        "group": "education",
        "name": "تصديق شهادة مدرسية",
        "source": "https://moe.gov.jo/sites/default/files/documents/20-7-201411-48-08_am.pdf"
      },
      {
        "id": "education-2",
        "group": "education",
        "name": "إصدار كشف علامات الثانوية العامة",
        "source": "https://moe.gov.jo/sites/default/files/documents/20-7-201411-48-08_am.pdf"
      },
      {
        "id": "education-3",
        "group": "education",
        "name": "إصدار شهادة الثانوية العامة",
        "source": "https://moe.gov.jo/sites/default/files/documents/20-7-201411-48-08_am.pdf"
      },
      {
        "id": "education-4",
        "group": "education",
        "name": "معادلة شهادة مدرسية",
        "source": "https://moe.gov.jo/sites/default/files/documents/20-7-201411-48-08_am.pdf"
      },
      {
        "id": "education-5",
        "group": "education",
        "name": "تصديق ملف نقل طالب",
        "source": "https://moe.gov.jo/sites/default/files/documents/20-7-201411-48-08_am.pdf"
      },
      {
        "id": "equivalence-1",
        "group": "equivalence",
        "name": "معادلة شهادة جامعية",
        "source": "https://rce.mohe.gov.jo/Default"
      },
      {
        "id": "equivalence-2",
        "group": "equivalence",
        "name": "تصديق شهادة جامعية",
        "source": "https://rce.mohe.gov.jo/Default"
      },
      {
        "id": "equivalence-3",
        "group": "equivalence",
        "name": "طلب اعتراف بمؤسسة تعليم عال",
        "source": "https://rce.mohe.gov.jo/Default"
      },
      {
        "id": "equivalence-4",
        "group": "equivalence",
        "name": "حجز موعد تصديق الشهادات",
        "source": "https://rce.mohe.gov.jo/Default"
      },
      {
        "id": "insurance-1",
        "group": "insurance",
        "name": "إصدار بطاقة تأمين صحي",
        "source": "https://www.moh.gov.jo/EBV4.0/Root_Storage/AR/EB_HomePage/دليل_الخدمات.pdf"
      },
      {
        "id": "insurance-2",
        "group": "insurance",
        "name": "تجديد التأمين الصحي",
        "source": "https://www.moh.gov.jo/EBV4.0/Root_Storage/AR/EB_HomePage/دليل_الخدمات.pdf"
      },
      {
        "id": "insurance-3",
        "group": "insurance",
        "name": "إصدار بطاقة تأمين بدل فاقد",
        "source": "https://www.moh.gov.jo/EBV4.0/Root_Storage/AR/EB_HomePage/دليل_الخدمات.pdf"
      },
      {
        "id": "insurance-4",
        "group": "insurance",
        "name": "إصدار بطاقة تأمين بدل تالف",
        "source": "https://www.moh.gov.jo/EBV4.0/Root_Storage/AR/EB_HomePage/دليل_الخدمات.pdf"
      },
      {
        "id": "insurance-5",
        "group": "insurance",
        "name": "إضافة منتفع إلى التأمين الصحي",
        "source": "https://www.moh.gov.jo/EBV4.0/Root_Storage/AR/EB_HomePage/دليل_الخدمات.pdf"
      },
      {
        "id": "health-1",
        "group": "health",
        "name": "طلب تأمين صحي",
        "source": "https://www.moh.gov.jo/EBV4.0/Root_Storage/AR/EB_HomePage/دليل_الخدمات.pdf"
      },
      {
        "id": "health-2",
        "group": "health",
        "name": "تجديد بطاقة التأمين الصحي",
        "source": "https://www.moh.gov.jo/EBV4.0/Root_Storage/AR/EB_HomePage/دليل_الخدمات.pdf"
      },
      {
        "id": "health-3",
        "group": "health",
        "name": "إصدار بطاقة تأمين بدل فاقد",
        "source": "https://www.moh.gov.jo/EBV4.0/Root_Storage/AR/EB_HomePage/دليل_الخدمات.pdf"
      },
      {
        "id": "labor-1",
        "group": "labor",
        "name": "إصدار تصريح عمل",
        "source": "https://www.mol.gov.jo/Default/Ar"
      },
      {
        "id": "labor-2",
        "group": "labor",
        "name": "تجديد تصريح عمل",
        "source": "https://www.mol.gov.jo/Default/Ar"
      },
      {
        "id": "labor-3",
        "group": "labor",
        "name": "ترخيص مكتب تشغيل",
        "source": "https://www.mol.gov.jo/Default/Ar"
      },
      {
        "id": "labor-4",
        "group": "labor",
        "name": "المصادقة على النظام الداخلي",
        "source": "https://www.mol.gov.jo/Default/Ar"
      },
      {
        "id": "labor-5",
        "group": "labor",
        "name": "تقديم شكوى عمالية",
        "source": "https://www.mol.gov.jo/Default/Ar"
      },
      {
        "id": "social-security-1",
        "group": "social-security",
        "name": "طلب كشف اشتراكات الضمان",
        "source": "https://www.ssc.gov.jo/"
      },
      {
        "id": "social-security-2",
        "group": "social-security",
        "name": "تحديث بيانات الضمان",
        "source": "https://www.ssc.gov.jo/"
      },
      {
        "id": "social-security-3",
        "group": "social-security",
        "name": "طلب راتب تقاعد",
        "source": "https://www.ssc.gov.jo/"
      },
      {
        "id": "social-security-4",
        "group": "social-security",
        "name": "طلب تعويض الدفعة الواحدة",
        "source": "https://www.ssc.gov.jo/"
      },
      {
        "id": "agriculture-1",
        "group": "agriculture",
        "name": "إصدار شهادة صحة نباتية",
        "source": "https://market-platform.moa.gov.jo/ar/faq/"
      },
      {
        "id": "agriculture-2",
        "group": "agriculture",
        "name": "إصدار شهادة صحة حيوانية",
        "source": "https://market-platform.moa.gov.jo/ar/faq/"
      },
      {
        "id": "foreign-1",
        "group": "foreign",
        "name": "تصديق شهادة تعليمية",
        "source": "https://mfa.gov.jo/content/Form/خدمة-تصديق-الوثائق-مركز-الوزارة2"
      },
      {
        "id": "foreign-2",
        "group": "foreign",
        "name": "تصديق وثيقة تجارية",
        "source": "https://mfa.gov.jo/content/Form/خدمة-تصديق-الوثائق-مركز-الوزارة2"
      },
      {
        "id": "foreign-3",
        "group": "foreign",
        "name": "تصديق وكالة أو تفويض",
        "source": "https://mfa.gov.jo/content/Form/خدمة-تصديق-الوثائق-مركز-الوزارة2"
      },
      {
        "id": "foreign-4",
        "group": "foreign",
        "name": "تصديق عقد عمل",
        "source": "https://mfa.gov.jo/content/Form/خدمة-تصديق-الوثائق-مركز-الوزارة2"
      },
      {
        "id": "foreign-5",
        "group": "foreign",
        "name": "تصديق وثيقة أحوال مدنية",
        "source": "https://mfa.gov.jo/content/Form/خدمة-تصديق-الوثائق-مركز-الوزارة2"
      },
      {
        "id": "justice-1",
        "group": "justice",
        "name": "إصدار شهادة عدم محكومية",
        "source": "https://moj.gov.jo/"
      },
      {
        "id": "justice-2",
        "group": "justice",
        "name": "تنظيم وكالة عدلية",
        "source": "https://moj.gov.jo/"
      },
      {
        "id": "justice-3",
        "group": "justice",
        "name": "تصديق مستندات لدى كاتب العدل",
        "source": "https://moj.gov.jo/"
      },
      {
        "id": "justice-4",
        "group": "justice",
        "name": "الاستعلام عن دعوى",
        "source": "https://moj.gov.jo/"
      },
      {
        "id": "local-1",
        "group": "local",
        "name": "إصدار رخصة مهن",
        "source": "https://mola.gov.jo/AR/Pages/الخدمات_الالكترونية_التي_يجري_العمل__على_تطويرها"
      },
      {
        "id": "local-2",
        "group": "local",
        "name": "تجديد رخصة مهن",
        "source": "https://mola.gov.jo/AR/Pages/الخدمات_الالكترونية_التي_يجري_العمل__على_تطويرها"
      },
      {
        "id": "local-3",
        "group": "local",
        "name": "إصدار رخصة بناء",
        "source": "https://mola.gov.jo/AR/Pages/الخدمات_الالكترونية_التي_يجري_العمل__على_تطويرها"
      },
      {
        "id": "local-4",
        "group": "local",
        "name": "طلب إذن إشغال",
        "source": "https://mola.gov.jo/AR/Pages/الخدمات_الالكترونية_التي_يجري_العمل__على_تطويرها"
      },
      {
        "id": "local-5",
        "group": "local",
        "name": "طلب مخطط موقع تنظيمي",
        "source": "https://mola.gov.jo/AR/Pages/الخدمات_الالكترونية_التي_يجري_العمل__على_تطويرها"
      },
      {
        "id": "investment-1",
        "group": "investment",
        "name": "تسجيل مؤسسة في منطقة تنموية",
        "source": "https://www.moin.gov.jo/EBV4.0/Root_Storage/AR/دليل_الترخيص_2023__النسخة_النهائية.pdf"
      },
      {
        "id": "investment-2",
        "group": "investment",
        "name": "طلب ترخيص نشاط اقتصادي",
        "source": "https://www.moin.gov.jo/EBV4.0/Root_Storage/AR/دليل_الترخيص_2023__النسخة_النهائية.pdf"
      },
      {
        "id": "investment-3",
        "group": "investment",
        "name": "تعديل بيانات مؤسسة استثمارية",
        "source": "https://www.moin.gov.jo/EBV4.0/Root_Storage/AR/دليل_الترخيص_2023__النسخة_النهائية.pdf"
      },
      {
        "id": "hajj-1",
        "group": "hajj",
        "name": "تسجيل طلب حج",
        "source": "https://www.awqaf.gov.jo/AR/List/دليل_الخدمات"
      },
      {
        "id": "hajj-2",
        "group": "hajj",
        "name": "متابعة طلب حج",
        "source": "https://www.awqaf.gov.jo/AR/List/دليل_الخدمات"
      }
    ],
    "sources": [
      {
        "id": "pm",
        "url": "https://www.pm.gov.jo/AR/Pages/دليل_الوزارات_والدوائر_الحكومية",
        "title": "دليل رئاسة الوزراء للوزارات والدوائر",
        "checked": "2026-10-13"
      },
      {
        "id": "cspd",
        "url": "https://www.cspd.gov.jo/Default/Ar",
        "title": "دليل خدمات cspd",
        "checked": "2026-10-13"
      },
      {
        "id": "dvld",
        "url": "https://www.dvld.gov.jo/AR/List/خدمات_الالكترونية",
        "title": "دليل خدمات dvld",
        "checked": "2026-10-13"
      },
      {
        "id": "foreigners",
        "url": "https://moi.gov.jo/Ar/Pages/الطلبات_الالكترونية_للتأشيرات_والاقامات",
        "title": "دليل خدمات foreigners",
        "checked": "2026-10-13"
      },
      {
        "id": "bridges",
        "url": "https://moi.gov.jo/Ar/Pages/الطلبات_الالكترونية_للتأشيرات_والاقامات",
        "title": "دليل خدمات bridges",
        "checked": "2026-10-13"
      },
      {
        "id": "dls",
        "url": "https://dls.gov.jo/Ar/Modules/FAQ",
        "title": "دليل خدمات dls",
        "checked": "2026-10-13"
      },
      {
        "id": "tax",
        "url": "https://istd.gov.jo/",
        "title": "دليل خدمات tax",
        "checked": "2026-10-13"
      },
      {
        "id": "companies",
        "url": "https://form.jordan.gov.jo/wps/portal/Home/publishEservices?lang=ar",
        "title": "دليل خدمات companies",
        "checked": "2026-10-13"
      },
      {
        "id": "trade",
        "url": "https://www.mit.gov.jo/Ar/Modules/FAQ",
        "title": "دليل خدمات trade",
        "checked": "2026-10-13"
      },
      {
        "id": "patents",
        "url": "https://ippd.mit.gov.jo/",
        "title": "دليل خدمات patents",
        "checked": "2026-10-13"
      },
      {
        "id": "standards",
        "url": "https://eservice.jsmo.gov.jo/",
        "title": "دليل خدمات standards",
        "checked": "2026-10-13"
      },
      {
        "id": "education",
        "url": "https://moe.gov.jo/sites/default/files/documents/20-7-201411-48-08_am.pdf",
        "title": "دليل خدمات education",
        "checked": "2026-10-13"
      },
      {
        "id": "equivalence",
        "url": "https://rce.mohe.gov.jo/Default",
        "title": "دليل خدمات equivalence",
        "checked": "2026-10-13"
      },
      {
        "id": "insurance",
        "url": "https://www.moh.gov.jo/EBV4.0/Root_Storage/AR/EB_HomePage/دليل_الخدمات.pdf",
        "title": "دليل خدمات insurance",
        "checked": "2026-10-13"
      },
      {
        "id": "health",
        "url": "https://www.moh.gov.jo/EBV4.0/Root_Storage/AR/EB_HomePage/دليل_الخدمات.pdf",
        "title": "دليل خدمات health",
        "checked": "2026-10-13"
      },
      {
        "id": "labor",
        "url": "https://www.mol.gov.jo/Default/Ar",
        "title": "دليل خدمات labor",
        "checked": "2026-10-13"
      },
      {
        "id": "social-security",
        "url": "https://www.ssc.gov.jo/",
        "title": "دليل خدمات social-security",
        "checked": "2026-10-13"
      },
      {
        "id": "agriculture",
        "url": "https://market-platform.moa.gov.jo/ar/faq/",
        "title": "دليل خدمات agriculture",
        "checked": "2026-10-13"
      },
      {
        "id": "foreign",
        "url": "https://mfa.gov.jo/content/Form/خدمة-تصديق-الوثائق-مركز-الوزارة2",
        "title": "دليل خدمات foreign",
        "checked": "2026-10-13"
      },
      {
        "id": "justice",
        "url": "https://moj.gov.jo/",
        "title": "دليل خدمات justice",
        "checked": "2026-10-13"
      },
      {
        "id": "local",
        "url": "https://mola.gov.jo/AR/Pages/الخدمات_الالكترونية_التي_يجري_العمل__على_تطويرها",
        "title": "دليل خدمات local",
        "checked": "2026-10-13"
      },
      {
        "id": "investment",
        "url": "https://www.moin.gov.jo/EBV4.0/Root_Storage/AR/دليل_الترخيص_2023__النسخة_النهائية.pdf",
        "title": "دليل خدمات investment",
        "checked": "2026-10-13"
      },
      {
        "id": "hajj",
        "url": "https://www.awqaf.gov.jo/AR/List/دليل_الخدمات",
        "title": "دليل خدمات hajj",
        "checked": "2026-10-13"
      }
    ],
    "coverage": "الوزارات والجهات وفق دليل رئاسة الوزراء، وفروع وخدمات أمكن توثيقها من الأدلة المرفقة. لا تدّعي هذه النسخة حصر كل خدمة أو كل فرع. يتوفر أخرى لاستكمال نوع المعاملة."
  },
  "demoAccounts": [
    {
      "role": "client",
      "label": "العميل",
      "email": "client@wakeel.test",
      "password": "WakeelClient@123",
      "id": "client-1",
      "path": "Master-Client-Cycle/master-client-dash/client-dash.html"
    },
    {
      "role": "agent",
      "label": "الوكيل",
      "email": "agent@wakeel.test",
      "password": "WakeelAgent@123",
      "id": "agent-1",
      "path": "Master-Agent-Cycle/master-agent-dash/dashboard.html"
    },
    {
      "role": "admin",
      "label": "مدير المنصة",
      "email": "admin@wakeel.test",
      "password": "WakeelAdmin@123",
      "id": "ADM-1",
      "path": "Master-Admin-Cycle/master-admin-dash/dashboard.html"
    }
  ]
};
  Object.freeze(seed);
  root.WakeelMockData = seed;
})(typeof globalThis !== "undefined" ? globalThis : this);
