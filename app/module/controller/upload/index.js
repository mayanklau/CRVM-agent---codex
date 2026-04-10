const constant = require('../../../config/constant.js');
const jwtAuthMiddleware = require('../../../helper/jwtFile.js');
const router = require('express').Router({
    caseSensitive: true,
    strict: true
});
const UploadController = require('./uploadController.js');
const { upload ,validateMacros} = require('../../../helper/file.js');
const validation = require('.///validation.js')
// router.post('/uploadCSVFile',upload.single('file'), UploadController.addScanData);

// router.post('/uploadassetcsvfile', upload,
//     validateMacros,
//     // //validation.checkAsset//validation,
//     UploadController.addAssetScanData);


router.post('/uploadhumanresourcecsvfile', upload,
    //validation.check//validation,
    validateMacros,
    UploadController.addHumanResourceData);


router.get('/previewcsvrecords',
    //validation.check//validation,
    validateMacros,
    UploadController.previewUploadedRecords);

router.post('/uploadMatching', upload,
    validateMacros,
    jwtAuthMiddleware.checkValidUser,
    // //validation.check//validation,
    UploadController.uploadMatching);
router.post('/addAssetData',
    //validateMacros,
    jwtAuthMiddleware.checkValidUser,
    // //validation.check//validation,
    UploadController.addAssetScanData);
router.post('/addAssetFinanceData',
    //validateMacros,
    jwtAuthMiddleware.checkValidUser,
    // //validation.check//validation,
    UploadController.addAssetFinanceData);
router.post('/uploadCSVFile', upload,
    //validateMacros,
    jwtAuthMiddleware.checkValidUser,
    // //validation.check//validation,
    UploadController.addScanData);

router.post('/uploadCveRecom', upload,
    //validateMacros,
    jwtAuthMiddleware.checkValidUser,
    // //validation.check//validation,
    UploadController.uploadVulnerabilityCsvData);


module.exports = {
    router: router
};
