


export const CHECKOUT_ENDPOINTS_CONFIG = {
  



  

  


  orders: {
    
    process: '/api/orders/process',
    
    
    create: '/api/orders/create',
    
    
    getById: '/api/orders/:orderId',
    
    
    list: '/api/orders',
    
    
    cancel: '/api/orders/:orderId/cancel',
    
    
    updateStatus: '/api/orders/:orderId/status'
  },

  


  payments: {
    
    validate: '/api/payments/validate',
    
    
    confirm: '/api/payments/confirm',
    
    
    getMethods: '/api/payments/methods',
    
    
    refund: '/api/payments/:paymentId/refund',
    
    
    getById: '/api/payments/:paymentId'
  },

  


  shipping: {
    
    calculate: '/api/shipping/calculate',
    
    
    getMethods: '/api/shipping/methods',
    
    
    validatePostalCode: '/api/shipping/validate-postal-code',
    
    
    estimateDelivery: '/api/shipping/estimate'
  },

  


  extras: {
    
    validateCoupon: '/api/coupons/validate',
    
    
    applyCoupon: '/api/orders/:orderId/apply-coupon',
    
    
    saveAddress: '/api/users/addresses',
    
    
    getAddresses: '/api/users/addresses',
    
    
    deleteAddress: '/api/users/addresses/:addressId'
  }
};


export const HTTP_STATUS_CODES = {
  
  SUCCESS: 200,
  CREATED: 201,
  NO_CONTENT: 204,

  
  BAD_REQUEST: 400,          
  UNAUTHORIZED: 401,         
  FORBIDDEN: 403,            
  NOT_FOUND: 404,            
  CONFLICT: 409,             
  UNPROCESSABLE: 422,        

  
  SERVER_ERROR: 500,         
  SERVICE_UNAVAILABLE: 503   
};






export const ERROR_CODES = {
  
  PAYMENT_DECLINED: 'PAYMENT_DECLINED',
  INSUFFICIENT_FUNDS: 'INSUFFICIENT_FUNDS',
  INVALID_CARD: 'INVALID_CARD',
  EXPIRED_CARD: 'EXPIRED_CARD',
  PAYMENT_GATEWAY_ERROR: 'PAYMENT_GATEWAY_ERROR',

  
  INVALID_POSTAL_CODE: 'INVALID_POSTAL_CODE',
  SHIPPING_NOT_AVAILABLE: 'SHIPPING_NOT_AVAILABLE',
  ADDRESS_VALIDATION_FAILED: 'ADDRESS_VALIDATION_FAILED',

  
  EMPTY_CART: 'EMPTY_CART',
  OUT_OF_STOCK: 'OUT_OF_STOCK',
  PRICE_CHANGED: 'PRICE_CHANGED',
  ORDER_NOT_FOUND: 'ORDER_NOT_FOUND',
  ORDER_ALREADY_PROCESSED: 'ORDER_ALREADY_PROCESSED',

  
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  UNAUTHORIZED: 'UNAUTHORIZED',
  SERVER_ERROR: 'SERVER_ERROR'
};






export const REQUEST_CONFIG = {
  
  timeout: 30000, 

  
  maxRetries: 3,

  
  retryDelay: 1000, 

  
  noRetryEndpoints: [
    '/api/orders/process',
    '/api/orders/create',
    '/api/payments/confirm'
  ]
};






export const CUSTOM_HEADERS = {
  
  'X-App-Version': '1.0.0',
  
  
  'X-Client-Type': 'web',
  
  
  'Accept-Language': 'es-MX'
};




























