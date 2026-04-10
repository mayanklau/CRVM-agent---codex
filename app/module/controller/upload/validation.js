const { body, query, validationResult } = require('express-validator');
const fs = require('fs');
const csv = require('csv-parser');

exports.checkAssetValidation = [
    query("zoneId")
      .isInt().withMessage("Zone ID must be a valid integer.")
      .notEmpty().withMessage("Zone ID is mandatory."),
  
    query("scannerId")
      .isInt().withMessage("Scanner ID must be a valid integer.")
      .notEmpty().withMessage("Scanner ID is mandatory."),
    body('file').custom((_, { req }) => {
        if (!req.file) {
            throw new Error('File upload is mandatory.');
        }
        return true;
    }),
    async (req, res, next) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(422).json({ message: 'Validation error.', errors: errors.array() });
        }

        const results = [];
        const validationErrors = [];
        
        fs.createReadStream(req.file.path)
            .pipe(csv())
            .on('data', (data) => results.push(data))
            .on('end', () => {
                const mandatoryFields = [
                    'AssetReachability', 'AssetCriticality', 'CompensatoryControl',
                    'ApiConfidentiality', 'ApiIntegrity', 'ApiAvailability',
                    'DBConfidentiality', 'DBIntegrity', 'DBAvailability',
                    'DataIntegrity', 'DataAvailability', 'Weight',
                    'SoftwareConfidentiality', 'SoftwareIntegrity', 'SoftwareAvailability',
                    'HardwareConfidentiality', 'HardwareIntegrity', 'HardwareAvailability',
                    'ProbabilityOfOccurence', 'SeverityOfthreat'
                ];

                results.forEach((row, index) => {
                    const hasData = Object.values(row).some(field => field && field.trim() !== "");
                    if (hasData) {
                        mandatoryFields.forEach(field => {
                            if (!row[field] || row[field].trim() === "") {
                                validationErrors.push({ key: `${field}-${index}`, message: `${field} is mandatory in row ${index + 1}` });
                            }
                        });
                    }
                });

                if (validationErrors.length > 0) {
                    return res.status(422).json({ message: 'Validation error.', errors: validationErrors });
                }

                next();
            });
    }
];

exports.checkValidation = [
    query("zoneId")
      .isInt().withMessage("Zone ID must be a valid integer.")
      .notEmpty().withMessage("Zone ID is mandatory."),
  
    query("scannerId")
      .isInt().withMessage("Scanner ID must be a valid integer.")
      .notEmpty().withMessage("Scanner ID is mandatory."),
  
    (req, res, next) => {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        const cleanErrors = errors.array().map(({ value, ...rest }) => rest);
      return res.status(422).json({
        message: "Validation error.",
        errors: cleanErrors,
        });
      }
      next();
    }
  ];