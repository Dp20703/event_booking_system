
 # BACKEND TEST COVERAGE

------------------------|---------|----------|---------|---------|---------------------------------------------
File                    | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s                           
------------------------|---------|----------|---------|---------|---------------------------------------------
All files               |   87.47 |    81.12 |   92.15 |   86.95 |                                             
 src                    |     100 |      100 |     100 |     100 |                                             
  app.ts                |     100 |      100 |     100 |     100 |                                             
 src/config             |   83.33 |       50 |     100 |      80 |                                             
  env.ts                |   83.33 |       50 |     100 |      80 | 5                                           
 src/controllers        |   79.33 |    79.45 |    91.3 |   77.62 |                                             
  admin.controller.ts   |   38.46 |      100 |       0 |   27.27 | 9-18,27-36                                  
  auth.controller.ts    |   85.18 |       80 |     100 |      84 | 14,48,64,85                                 
  booking.controller.ts |   78.94 |       75 |     100 |   76.92 | 46-48,63,74,82,99,110,127,144-152           
  event.controller.ts   |   82.06 |    80.45 |     100 |   80.91 | ...,226,237,254,298-300,319,343,366,387-389 
 src/middleware         |   93.75 |    85.71 |     100 |   93.33 |                                             
  admin.middleware.ts   |   85.71 |       75 |     100 |   83.33 | 9                                           
  auth.middleware.ts    |   94.11 |    83.33 |     100 |   93.75 | 32                                          
  role.middleware.ts    |     100 |      100 |     100 |     100 |                                             
 src/models             |     100 |      100 |     100 |     100 |                                             
  booking.model.ts      |     100 |      100 |     100 |     100 |                                             
  event.model.ts        |     100 |      100 |     100 |     100 |                                             
  user.model.ts         |     100 |      100 |     100 |     100 |                                             
 src/routes             |     100 |      100 |     100 |     100 |                                             
  admin.routes.ts       |     100 |      100 |     100 |     100 |                                             
  auth.routes.ts        |     100 |      100 |     100 |     100 |                                             
  booking.routes.ts     |     100 |      100 |     100 |     100 |                                             
  event.routes.ts       |     100 |      100 |     100 |     100 |                                             
 src/services           |   95.28 |    86.95 |      90 |   95.28 |                                             
  admin.service.ts      |   71.42 |      100 |       0 |   71.42 | 5,12                                        
  auth.service.ts       |     100 |      100 |     100 |     100 |                                             
  booking.service.ts    |    92.3 |    81.25 |     100 |    92.3 | 81,107,122                                  
  event.service.ts      |     100 |     87.5 |     100 |     100 | 110-114,126                                 
------------------------|---------|----------|---------|---------|---------------------------------------------

Test Suites: 5 passed, 5 total
Tests:       70 passed, 70 total
Snapshots:   0 total
Time:        46.579 s


# FRONTEND TEST COVERAGE

 % Coverage report from v8
--------------------------|---------|----------|---------|---------|-------------------------------------------
File                      | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s                         
--------------------------|---------|----------|---------|---------|-------------------------------------------
All files                 |   34.48 |    23.35 |   22.75 |   35.23 |                                           
 src                      |     100 |      100 |     100 |     100 |                                           
  App.tsx                 |     100 |      100 |     100 |     100 |                                           
 src/components/admin     |     3.5 |        0 |       0 |    3.84 |                                           
  AdminHeader.tsx         |       0 |        0 |       0 |       0 | 9-35                                      
  AdminLayout.tsx         |       0 |        0 |       0 |       0 | 9-36                                      
  AdminSidebar.tsx        |      25 |        0 |       0 |      25 | 17-31                                     
  DeleteConfirmDialog.tsx |       0 |        0 |       0 |       0 | 13-14                                     
  EventFormDialog.tsx     |    3.33 |        0 |       0 |     3.7 | 20-69                                     
  StatCard.tsx            |       0 |        0 |       0 |       0 | 11                                        
 src/components/common    |     100 |      100 |     100 |     100 |                                           
  ThemeToggle.tsx         |     100 |      100 |     100 |     100 |                                           
 src/components/events    |   21.66 |     9.09 |   22.72 |   22.03 |                                           
  BookingDialog.tsx       |    5.71 |        0 |       0 |    5.88 | 34-192                                    
  EventCard.tsx           |      20 |        0 |       0 |      20 | 21-74                                     
  EventGrid.tsx           |   66.66 |    71.42 |   66.66 |   66.66 | 37,68-71                                  
  FilterBar.tsx           |      30 |      100 |   22.22 |      30 | 18,44-66,86-116                           
  Hero.tsx                |     100 |      100 |     100 |     100 |                                           
 src/components/layout    |   61.53 |       64 |   33.33 |   61.53 |                                           
  Navbar.tsx              |   61.53 |       64 |   33.33 |   61.53 | 21-22,113-132                             
 src/components/ui        |   70.58 |        0 |       0 |   70.58 |                                           
  button.tsx              |      60 |        0 |       0 |      60 | 45-46                                     
  dialog.tsx              |   72.72 |      100 |       0 |   72.72 | 19,34,58,72,86,101                        
  input.tsx               |   66.66 |      100 |       0 |   66.66 | 7                                         
  label.tsx               |      75 |      100 |       0 |      75 | 16                                        
 src/context              |      70 |    57.14 |   78.57 |   70.17 |                                           
  AuthContext.tsx         |   54.28 |       50 |   57.14 |   54.28 | 35-42,50-55,59-62,66-67,81                
  ThemeContext.tsx        |      92 |       60 |     100 |   95.45 | 62                                        
 src/data                 |     100 |      100 |     100 |     100 |                                           
  mockEvents.ts           |     100 |      100 |     100 |     100 |                                           
 src/lib                  |       0 |      100 |       0 |       0 |                                           
  utils.ts                |       0 |      100 |       0 |       0 | 5                                         
 src/pages                |      50 |      100 |       0 |      50 |                                           
  NotFound.tsx            |      50 |      100 |       0 |      50 | 2                                         
 src/pages/admin          |       0 |        0 |       0 |       0 |                                           
  AdminBookings.tsx       |       0 |        0 |       0 |       0 | 7-93                                      
  AdminDashboard.tsx      |       0 |        0 |       0 |       0 | 13-131                                    
  AdminEvents.tsx         |       0 |        0 |       0 |       0 | 9-203                                     
  AdminUsers.tsx          |       0 |        0 |       0 |       0 | 7-75                                      
 src/pages/auth           |   82.81 |    76.92 |     100 |   82.81 |                                           
  Login.tsx               |    86.2 |    78.57 |     100 |    86.2 | 26-27,35-36                               
  Register.tsx            |      80 |       75 |     100 |      80 | 22-23,27-28,32-33,52                      
 src/pages/bookings       |       0 |        0 |       0 |       0 |                                           
  MyBookings.tsx          |       0 |        0 |       0 |       0 | 43-395                                    
 src/pages/events         |   47.25 |    31.94 |    40.9 |   46.59 |                                           
  Events.tsx              |   47.25 |    31.94 |    40.9 |   46.59 | ...52,157-159,181-187,205-228,233-253,297 
 src/routes               |     100 |       90 |     100 |     100 |                                           
  AppRoutes.tsx           |     100 |      100 |     100 |     100 |                                           
  ProtectedRoute.tsx      |     100 |       90 |     100 |     100 | 39                                        
 src/services             |   11.76 |     5.55 |       0 |    12.5 |                                           
  admin.service.ts        |    4.76 |        0 |       0 |    5.26 | 41-48,53-85                               
  api.ts                  |   33.33 |       25 |       0 |   33.33 | 11-17                                     
  auth.service.ts         |   14.28 |      100 |       0 |   14.28 | 11-23                                     
 src/types                |     100 |      100 |     100 |     100 |                                           
  event.types.ts          |     100 |      100 |     100 |     100 |                                           
 src/utils                |   77.77 |    77.77 |     100 |   77.77 |                                           
  error.ts                |   77.77 |    77.77 |     100 |   77.77 | 16,23                                     
--------------------------|---------|----------|---------|---------|-------------------------------------------
