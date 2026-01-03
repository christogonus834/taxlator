//Tax Controller

const Joi = require('joi');
const payeService = require('../services/paye-service');

// Tax Calculation Request Schema
const taxRequestSchema = Joi.object({
  taxType: Joi.string()
    .valid('PAYE', 'PIT', 'FREELANCER', 'CIT')
    .required()
    .messages({
      'any.required': 'Tax type is required',
      'any.only': 'Tax type must be one of: PAYE, PIT, FREELANCER, CIT'
    }),
  grossIncome: Joi.number()
    .positive()
    .max(999999999999) // Reasonable maximum
    .precision(2) // Max 2 decimal places
    .required()
    .messages({
      'any.required': 'Gross income is required',
      'number.positive': 'Gross income must be a positive number',
      'number.max': 'Gross income exceeds maximum allowed value'
    }),
  frequency: Joi.string()
    .valid('monthly', 'annual')
    .default('annual')
    .messages({
      'any.only': 'Frequency must be either monthly or annual'
    }),
  pension: Joi.boolean()
    .default(true),
  nhf: Joi.boolean()
    .default(false),
  allowances: Joi.number()
    .min(0)
    .max(999999999999)
    .precision(2)
    .optional()
    .messages({
      'number.min': 'Allowances cannot be negative',
      'number.max': 'Allowances exceed maximum allowed value'
    }),
  expenses: Joi.number()
    .min(0)
    .max(999999999999)
    .precision(2)
    .optional()
    .messages({
      'number.min': 'Expenses cannot be negative',
      'number.max': 'Expenses exceed maximum allowed value'
    }),
  turnover: Joi.number()
    .min(0)
    .max(999999999999)
    .precision(2)
    .optional()
    .messages({
      'number.min': 'Turnover cannot be negative',
      'number.max': 'Turnover exceeds maximum allowed value'
    }),
  profit: Joi.number()
    .max(999999999999)
    .precision(2)
    .optional()
    .messages({
      'number.max': 'Profit exceeds maximum allowed value'
    })
}).custom((value, helpers) => {
  const { taxType, expenses, turnover, profit, grossIncome, allowances } = value;
  
  // Freelancer validation
  if (taxType === 'FREELANCER') {
    if (expenses === undefined || expenses === null) {
      return helpers.message('Expenses are required for freelancer tax calculation');
    }
    if (expenses > grossIncome) {
      return helpers.message('Expenses cannot exceed gross income');
    }
  }
  
  // PAYE validation
  if (taxType === 'PAYE' && expenses !== undefined) {
    return helpers.message('Expenses are not applicable for PAYE tax type');
  }
  
  // PIT validation
  if (taxType === 'PIT' && expenses !== undefined) {
    return helpers.message('Expenses are not applicable for PIT tax type');
  }
  
  // CIT validation
  if (taxType === 'CIT') {
    if (turnover === undefined || turnover === null) {
      return helpers.message('Turnover is required for Company Income Tax');
    }
    if (profit === undefined || profit === null) {
      return helpers.message('Profit is required for Company Income Tax');
    }
    if (profit < 0 && Math.abs(profit) > turnover) {
      return helpers.message('Loss cannot exceed turnover');
    }
  }
  
  // General validation - allowances shouldn't exceed gross income
  if (allowances && allowances > grossIncome) {
    return helpers.message('Allowances cannot exceed gross income');
  }
  
  return value;
}, 'Tax type specific validation');

// POST /tax/calculate
exports.calculateTax = async (req, res, next) => {
  try {
    // Validate request body
    const { value, error } = taxRequestSchema.validate(req.body, {
      abortEarly: false,
      stripUnknown: true
    });
    
    if (error) {
      const errorMessages = error.details.map(detail => ({
        field: detail.path.join('.'),
        message: detail.message
      }));
      
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: errorMessages
      });
    }
    
    // Route to correct service based on tax type
    let result;
    
    switch (value.taxType) {
      case 'PAYE':
      case 'PIT':
        result = await payeService.calculatePAYE(value);
        break;
      
      case 'FREELANCER':
        result = await payeService.calculateFreelancerTax(value);
        break;
      
      case 'CIT':
        result = await payeService.calculateCompanyTax(value);
        break;
      
      default:
        return res.status(400).json({
          success: false,
          error: 'Unsupported tax type',
          message: `Tax type ${value.taxType} is not supported`
        });
    }
    
    // Send successful response
    res.status(200).json({
      success: true,
      data: result
    });
    
  } catch (error) {
    // Check if it's a known service error
    if (error.statusCode) {
      return res.status(error.statusCode).json({
        success: false,
        error: error.message || 'Tax calculation failed'
      });
    }
    
    // Pass unknown errors to error middleware
    next(error);
  }
};

// GET /tax/types - Get available tax types (bonus endpoint)
exports.getTaxTypes = (req, res) => {
  res.status(200).json({
    success: true,
    data: {
      taxTypes: [
        {
          code: 'PAYE',
          name: 'Pay As You Earn',
          description: 'Tax for salaried employees',
          requiredFields: ['grossIncome', 'frequency']
        },
        {
          code: 'PIT',
          name: 'Personal Income Tax',
          description: 'Tax for personal income',
          requiredFields: ['grossIncome', 'frequency']
        },
        {
          code: 'FREELANCER',
          name: 'Freelancer Tax',
          description: 'Tax for self-employed individuals',
          requiredFields: ['grossIncome', 'expenses', 'frequency']
        },
        {
          code: 'CIT',
          name: 'Company Income Tax',
          description: 'Tax for registered companies',
          requiredFields: ['turnover', 'profit']
        }
      ]
    }
  });
};