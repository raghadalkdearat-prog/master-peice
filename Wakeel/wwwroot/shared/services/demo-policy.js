/* Demo-only policies. Never use client-side authorization as production security. */
(function (root) {
  'use strict';
  const roles = Object.freeze(['client', 'agent', 'admin']);
  const status = Object.freeze({transaction:['draft','published','awaiting-payment','active','completed','cancelled'],offer:['pending','accepted','rejected','withdrawn'],payment:['pending','processing','paid','failed','refunded'],ticket:['open','in-progress','resolved','closed']});
  const grants = Object.freeze({
    client:['transactions:read','transactions:create','transactions:update','transactions:delete','offers:read','offers:accept','payments:read','payments:write','reviews:read','reviews:write','support:read','support:write','notifications:read','notifications:write','users:self','services:read','documents:write','messages:write'],
    agent:['transactions:read','transactions:progress','offers:read','offers:create','offers:withdraw','payments:read','reviews:read','support:read','support:write','notifications:read','notifications:write','users:self','services:read','documents:write','messages:write'],
    admin:['transactions:read','transactions:moderate','offers:read','payments:read','payments:moderate','reviews:read','reviews:moderate','support:read','support:moderate','notifications:read','notifications:write','users:read','users:moderate','services:read','services:moderate','audit:read','audit:write']
  });
  const result = (ok, code, message) => Object.freeze({allowed:ok,code:code||null,message:message||null});
  function access(role, permission) {
    // TODO(BACKEND): enforce on ASP.NET Core endpoints with [Authorize] and resource-based policies.
    return roles.includes(role) && grants[role].includes(permission) ? result(true) : result(false,'FORBIDDEN','This action is not permitted.');
  }
  function transition(entity,from,to,role) {
    // TODO(BACKEND): move state-machine transitions to domain services; verify resource ownership server-side.
    const graph = {
      transaction:{draft:['published','cancelled'],published:['awaiting-payment','cancelled'], 'awaiting-payment':['active','published','cancelled'],active:['completed'],completed:[],cancelled:[]},
      offer:{pending:['accepted','rejected','withdrawn'],accepted:[],rejected:[],withdrawn:[]},
      payment:{pending:['processing','failed'],processing:['paid','failed'],paid:['refunded'],failed:[],refunded:[]},
      ticket:{open:['in-progress','resolved','closed'],'in-progress':['resolved','closed'],resolved:['closed'],closed:[]}
    };
    if (!graph[entity] || !status[entity].includes(from) || !status[entity].includes(to)) return result(false,'VALIDATION_ERROR','Unknown status.');
    if (!roles.includes(role)) return result(false,'FORBIDDEN','Unknown role.');
    return graph[entity][from].includes(to)?result(true):result(false,'INVALID_TRANSITION','Status transition not allowed.');
  }
  const policy = Object.freeze({roles,status,grants,access,transition});
  root.WakeelDemoPolicy=policy;
  if(typeof module==='object' && module.exports) module.exports=policy;
})(typeof globalThis!=='undefined'?globalThis:this);
