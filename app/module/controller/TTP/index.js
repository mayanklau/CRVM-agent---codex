const constant = require('../../../config/constant');
const jwtAuthMiddleware = require('../../../helper/jwtFile');
const router = require('express').Router({
    caseSensitive: true,
    strict: true
});

const TTPController = require('./TTPController');
const TTPValidation = require('./validation');

router.get('/attackttpdetailsbyvul',
    jwtAuthMiddleware.checkValidUser,
    TTPValidation.checkValidation,
    TTPController.getATTACKTTPDetailsByVul
);
// Pass Technique Name as query paramater in this url as [http://localhost:3001/TTP/techniquedetailsbyname?techniquename=OS Credential Dumping: Cached Domain Credentials]

router.get('/attackttpdetailsbyattacktechname',
    jwtAuthMiddleware.checkValidUser,
    TTPValidation.checkValidation,
    TTPValidation.attackTechniqueNameValidation,
    TTPController.getATTACKTTPDetailsByAttackTechniqueName
);
// Pass Technique Name as query paramater in this url as [http://localhost:3001/TTP/techniquedetailsbyname?techniquename=OS Credential Dumping: Cached Domain Credentials

router.get('/defendttpdetailsbydefendtechid',
    jwtAuthMiddleware.checkValidUser,
    TTPValidation.checkValidation,
    TTPValidation.defendTechniqueIDValidation,
    TTPController.getDEFENDTTPDetailsByDefendTechniqueID
);

router.get('/defendttpdetailsbyvul',
    jwtAuthMiddleware.checkValidUser,
    TTPValidation.checkValidation,
    TTPController.getDEFENDTTPDetailsByVul
);


router.get('/atlasttpdetailsbyatlastechname',
    jwtAuthMiddleware.checkValidUser,
    TTPValidation.checkValidation,
    TTPController.getATLASTTPDetailsByAtlasTechniqueName
);

// Pass Technique Name as query paramater in this url as [http://localhost:3001/TTP/techniquedetailsbyname?techniquename=OS Credential Dumping: Cached Domain Credentials]

//============================================================================================================================================================
//APIs For ATTACK , DEFEND AND ATLAS Mapping Charts
//============================================================================================================================================================
router.get('/defendttpchart',
    jwtAuthMiddleware.checkValidUser,
    TTPValidation.checkValidation,
    TTPController.getDEFENDTTPChart
);

router.get('/attackttpchart',
    jwtAuthMiddleware.checkValidUser,
    TTPValidation.checkValidation,
    TTPController.getATTACKTTPChart
);

router.get('/atlasttpchart',
    jwtAuthMiddleware.checkValidUser,
    TTPValidation.checkValidation,
    TTPController.getATLASTTPChart
);

//=============================================================================================================================================================
//APIs for vulnerability management page
//============================================================================================================================================================
router.get('/associatedassociatedvullistbyhostip',
    jwtAuthMiddleware.checkValidUser,
    TTPValidation.checkValidation,
    TTPController.getAssociatedVulListByHostIP
);

router.get('/attackttpdetailsbyattacktechid',
    jwtAuthMiddleware.checkValidUser,
    TTPValidation.checkValidation,
    TTPValidation.attackTechniqueIDValidation,
    TTPController.getATTACKTTPDetailsByAttackTechniqueID
);

router.get('/defendttpdetailsbyattacktechid',
    jwtAuthMiddleware.checkValidUser,
    TTPValidation.checkValidation,
    TTPValidation.attackTechniqueIDValidation,
    TTPController.getDEFENDTTPDetailsByAttackTechniqueID
);

router.get('/defendttpdetailsbyattacktechname',
    jwtAuthMiddleware.checkValidUser,
    TTPValidation.checkValidation,
    TTPValidation.attackTechniqueNameValidation,
    TTPController.getDEFENDTTPDetailsByAttackTechniqueName
);



//===================================================================================================================================================================
router.get('/getattackoccurcount',
    jwtAuthMiddleware.checkValidUser,
    TTPValidation.checkValidation,
    TTPController.getATTACKTTPOccurCount
);

router.get('/getdefendoccurcount',
    jwtAuthMiddleware.checkValidUser,
    TTPValidation.checkValidation,
    TTPController.getDEFENDTTPOccurCount
);

router.get('/getassociatedipsbyattacktechid',
    jwtAuthMiddleware.checkValidUser,
    TTPValidation.checkValidation,
    TTPValidation.attackTechniqueIDValidation,
    TTPController.getATTACKTTPAssociatedIP
);

router.get('/getassociatedipsbydefendtechid',
    jwtAuthMiddleware.checkValidUser,
    TTPValidation.checkValidation,
    TTPValidation.defendTechniqueIDValidation,
    TTPController.getDEFENDTTPAssociatedIP
);

router.get('/getassociatedattackttpbyhostip',
    jwtAuthMiddleware.checkValidUser,
    TTPValidation.checkValidation,
    TTPController.getATTACKTTPByHostIP
);

router.get('/getassociateddefendttpbyhostip',
    jwtAuthMiddleware.checkValidUser,
    TTPValidation.checkValidation,
    TTPController.getDEFENDTTPByHostIP
);

router.get('/attackDefendByHostip',
    jwtAuthMiddleware.checkValidUser,
    TTPValidation.checkValidation,
    TTPController.getATTACKDEFENDTTPByHostIP
);

router.get('/riskLifeCycle',
    jwtAuthMiddleware.checkValidUser,
    TTPController.getRiskLifeCycleByHostIP
);

router.get('/attackDefendByVul',
    jwtAuthMiddleware.checkValidUser,
    TTPController.getAttackAndDefendByVulnerability
);

router.get('/attackttpipdata',
    jwtAuthMiddleware.checkValidUser,
    TTPValidation.checkValidation,
    TTPController.getATTACKTTPIPChart
);
router.get(
  "/defendttpipdata",
  jwtAuthMiddleware.checkValidUser,
  TTPValidation.checkValidation,
  TTPController.getDEFENDTTPIPChart
);

router.get('/attackDefendForAllIps',
    jwtAuthMiddleware.checkValidUser,
    TTPValidation.zoneIdValidation,
    TTPValidation.scannerIdValidation,
    TTPController.getATTACKDEFENDTTP
);

module.exports = {
    router: router
};