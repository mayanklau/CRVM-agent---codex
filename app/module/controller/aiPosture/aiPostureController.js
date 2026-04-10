const { json } = require("body-parser");
const loggerObj = require("../../../core/logger.js");
const tableAlias = require("../../../config/tableAlias.js");
const sequelize = require("../../../core/mysql-red-team.js");
const { v4: uuidv4 } = require("uuid");
const { Op } = require("sequelize");

const aiSources = tableAlias.aiSources || "aiSources";
const aiModelsTbl = tableAlias.aiModels || "aiModels";
const aiLayersTbl = tableAlias.aiModelLayers || "AiModelLayers";
const aiDepTbl = tableAlias.aiModelDependency || "AiModelDependency";
const aiDepVulnTbl = tableAlias.aiModelDependencyVulnerability || "AiModelDependencyVulnerability";
const aiSbomComponents = tableAlias.aiSbomComponents || "AiSbomComponents";
const aiSbomVulns = tableAlias.aiSbomVulnerabilities || "AiSbomVulnerabilities";
const aiSbomExploits = tableAlias.aiSbomExploits || "AiSbomExploits";
const aiCommits = tableAlias.aiCommit || "AiCommits";
const aiDataExposure = tableAlias.aiDataExposure || "AiDataExposure";
const aiDataExposurePii = tableAlias.aiDataExposurePii || "AiDataExposurePii";
const aiDataExposureFindings = tableAlias.aiDataExposureFindings || "AiDataExposureFindings";
const aiDataExposureRE = tableAlias.aiDataExposureRE || "AiDataExposureRE";
const aiDataExposureSC = tableAlias.aiDataExposureSC || "AiDataExposureSC";
const aiSastFindings = tableAlias.aiSastFindings || "AiSastFindings";
const aiIacFindings = tableAlias.aiIacFindings || "AiIacFindings";
const aiPythonVulnerabilities = tableAlias.aiPythonVulnerabilities || "AiPythonVulnerabilities";
const aiMitigations = tableAlias.aiMitigations || "AiMitigations";
const aiDbSource = tableAlias.aiDbSource || "AiDbSource";
const aiDbScanResult = tableAlias.aiDbScanResult || "AiDbScanResult";
const aiApiCalls = tableAlias.aiApiCalls || "AiApiCalls";
const aiAnalysisSessions = tableAlias.aiAnalysisSessions || "AiAnalysisSessions";
const aiSustainbility =tableAlias.aiSustainbility || "AiSustainbility";
const aiRaiBias =tableAlias.aiRaiBias || "AiBias";
const aiDbPrivacySecurity = tableAlias.aiDbPrivacySecurity || "AiDbPrivacySecurity";
const aiAccountabilityResults = tableAlias.aiAccountabilityResults || "AiAccountabilityResults";  
const aiDbSources = tableAlias.aiDbSource || "AiDbSource";
const aiExplainabilityReport = tableAlias.aiExplainabilityReport || "AiExplainabilityReport";
const aiFairness = tableAlias.aiFairness || "AiFairness";

paginationFunc = async (pageNumber, pageSize) => {
  if (!pageNumber || !pageSize) {
    return {
      limit: 20,
      offset: 0,
    };
  }
  return {
    limit: Number(pageSize),
    offset: Number((pageNumber - 1) * pageSize),
  };
};

function sendResponse(res, message, payload, payloadCount = 0, netCount = 0) {
  return res.status(200).json({
    success: true,
    message,
    payload,
    payloadCount,
    netCount
  });
}

exports.getSourcesAndModels = async (req, res, next) => {
  try {
    let whereCondition = `WHERE s.IsActive = 1`;
    const query = `
      SELECT
        s.Id AS SourceId, s.UserId, s.RepositoryName, s.RepositoryUrl, s.CreatedDate AS linkedDate, 
        s.IsActive AS SourceActive, s.ScanStatus, s.CreatedDate, s.UpdatedDate,
        m.Id AS ModelId, m.ModelName, m.TotalParams, m.RiskScore, m.Framework, m.Architecture, 
        m.TotalLayers, m.Stage, m.UseCase, m.Path, m.IsActive AS ModelActive, 
        l.Id AS LayerId, l.Name AS LayerName, l.Type AS LayerType, l.ParamsCount, l.IsActive AS LayerActive,
        ac.Id AS AcId, ac.Library, ac.Method, ac.FullCall, ac.LineNumber, ac.FunctionName, 
        ac.Arguments, ac.IsActive AS ApiActive, ac.CreatedDate AS ApiCreatedDate,
        ases.Id AS AnalysisId, ases.FolderPath, ases.ScanTime, ases.TotalFilesScanned,
        ases.TotalProjectImports, ases.TotalUndefinedFunctions, ases.TotalApiCalls,
        ases.TotalMlOperations, ases.TotalMlLibraries, ases.TotalSuspiciousPatterns,
        ases.IsActive AS AnalysisActive,
        COUNT(m.Id) OVER () AS ModelsCount
      FROM ${aiSources} s
      LEFT JOIN ${aiModelsTbl} m
            ON s.Id = m.ScanId AND m.IsActive = :isActive
      LEFT JOIN ${aiLayersTbl} l
            ON l.ModelId = m.Id AND l.IsActive = :isActive
      LEFT JOIN ${aiApiCalls} ac
            ON ac.ScanId = s.Id AND ac.IsActive = :isActive  
      LEFT JOIN ${aiAnalysisSessions} ases
            ON ases.ScanId = s.Id AND ases.IsActive = :isActive  
      ${whereCondition};
    `;

    const rows = await sequelize.query(query, {
      replacements: { isActive: 1 },
      type: sequelize.QueryTypes.SELECT,
    });

    const sourcesMap = new Map();
    const modelsMap = new Map();
    const layersByModel = {};
    const apiCallsBySource = {};
    const analysisSessionsBySource = {};

    rows.forEach((r) => {
      if (!sourcesMap.has(r.SourceId)) {
        sourcesMap.set(r.SourceId, {
          Id: r.SourceId,
          UserId: r.UserId,
          RepositoryName: r.RepositoryName,
          RepositoryUrl: r.RepositoryUrl,
          linkedBy: "GitLab",
          linkedDate: r.linkedDate,
          IsActive: r.SourceActive,
          ScanStatus: r.ScanStatus,
          CreatedDate: r.CreatedDate,
          UpdatedDate: r.UpdatedDate,
          ModelsCount: r.ModelsCount || 0,
        });
      }

      if (r.ModelId && !modelsMap.has(r.ModelId)) {
        modelsMap.set(r.ModelId, {
          Id: r.ModelId,
          SourceId: r.SourceId,
          ModelName: r.ModelName,
          TotalParams: r.TotalParams,
          RiskScore: r.RiskScore,
          Framework: r.Framework,
          Architecture: r.Architecture,
          TotalLayers: r.TotalLayers,
          Stage: r.Stage,
          UseCase: r.UseCase,
          Path: r.Path,
          IsActive: r.ModelActive,
          RepositoryName: r.RepositoryName,
        });
      }

      if (r.LayerId) {
        if (!layersByModel[r.ModelId]) layersByModel[r.ModelId] = [];
        if (!layersByModel[r.ModelId].find((l) => l.Id === r.LayerId)) {
          layersByModel[r.ModelId].push({
            Id: r.LayerId,
            ModelId: r.ModelId,
            Name: r.LayerName,
            Type: r.LayerType,
            ParamsCount: r.ParamsCount,
            IsActive: r.LayerActive,
          });
        }
      }

      if (r.AcId) {
        if (!apiCallsBySource[r.SourceId]) apiCallsBySource[r.SourceId] = [];
        if (!apiCallsBySource[r.SourceId].find((ac) => ac.Id === r.AcId)) {
          apiCallsBySource[r.SourceId].push({
            Id: r.AcId,
            Library: r.Library,
            Method: r.Method,
            FullCall: r.FullCall,
            LineNumber: r.LineNumber,
            FunctionName: r.FunctionName,
            Arguments: r.Arguments,
            IsActive: r.ApiActive,
            CreatedDate: r.ApiCreatedDate,
          });
        }
      }

      if (r.AnalysisId) {
        if (!analysisSessionsBySource[r.SourceId])
          analysisSessionsBySource[r.SourceId] = [];
        if (
          !analysisSessionsBySource[r.SourceId].find(
            (a) => a.Id === r.AnalysisId
          )
        ) {
          analysisSessionsBySource[r.SourceId].push({
            Id: r.AnalysisId,
            FolderPath: r.FolderPath,
            ScanTime: r.ScanTime,
            TotalFilesScanned: r.TotalFilesScanned,
            TotalProjectImports: r.TotalProjectImports,
            TotalUndefinedFunctions: r.TotalUndefinedFunctions,
            TotalApiCalls: r.TotalApiCalls,
            TotalMlOperations: r.TotalMlOperations,
            TotalMlLibraries: r.TotalMlLibraries,
            TotalSuspiciousPatterns: r.TotalSuspiciousPatterns,
            IsActive: r.AnalysisActive,
          });
        }
      }
    });

    const sourcesArr = Array.from(sourcesMap.values());
    const modelsArr = Array.from(modelsMap.values());

    const sourcesData = sourcesArr.map((s, idx) => ({
      no: idx + 1,
      ...s,
      ApiCalls: apiCallsBySource[s.Id] || [],
      AnalysisSessions: analysisSessionsBySource[s.Id] || [],
    }));

    const modelsData = modelsArr.map((m, idx) => ({
      no: idx + 1,
      models: m.ModelName,
      TotalParams: m.TotalParams || "N/A",
      RiskScore: m.RiskScore || "N/A",
      Framework: m.Framework || "N/A",
      Architecture: m.Architecture || "N/A",
      TotalLayers: m.TotalLayers || "N/A",
      Stage: m.Stage || "N/A",
      UseCase: m.UseCase || "N/A",
      repository: m.RepositoryName,
    }));

    const modelDetails = {};
    const modelLayers = {};
    modelsArr.forEach((m) => {
      const ls = layersByModel[m.Id] || [];
      let totalParamsFromLayers = 0;
      const layersOut = ls.map((l) => {
        if (l.ParamsCount)
          totalParamsFromLayers += parseInt(l.ParamsCount, 10) || 0;
        return {
          key: l.Name,
          label: l.Name,
          type: l.Type,
          params: {
            paramscount: l.ParamsCount ?? 0,
            trainable: l.Trainable ? 1 : 0,
          },
          ...(l.ParamsCount
            ? { parameters: parseInt(l.ParamsCount, 10) || 0 }
            : {}),
        };
      });
      const finalParams =
        m.TotalParams && parseInt(m.TotalParams, 10) > 0
          ? parseInt(m.TotalParams, 10)
          : totalParamsFromLayers;

      modelLayers[m.ModelName] = layersOut;
      modelDetails[m.ModelName] = {
        framework: m.Framework || "Unknown",
        file_path: m.Path || "",
        use_case: "Classification",
        total_parameters: finalParams || 0,
      };
    });

    const repoModelCounts = {};
    modelsArr.forEach((model) => {
      if (!repoModelCounts[model.RepositoryName]) {
        repoModelCounts[model.RepositoryName] = 0;
      }
      repoModelCounts[model.RepositoryName]++;
    });

    const repositoryNames = Object.keys(repoModelCounts);
    const modelsCount = Object.values(repoModelCounts);

    const shadowAiData = [];
    sourcesArr.forEach((source) => {
      const apiCalls = apiCallsBySource[source.Id] || [];
      apiCalls.forEach((apiCall) => {
        shadowAiData.push({
          RepositoryName: source.RepositoryName,
          Library: apiCall.Library,
          Method: apiCall.Method,
          FullCall: apiCall.FullCall,
          LineNumber: apiCall.LineNumber,
          FunctionName: apiCall.FunctionName,
          Arguments: apiCall.Arguments,
          CreatedDate: apiCall.CreatedDate,
        });
      });
    });

    return res.status(200).json({
      sourcesData,
      modelsData,
      modelDetails,
      modelLayers,
      shadowAiData,
      repositoryNames,
      modelsCount,
      payloadCount: sourcesData.length,
    });
  } catch (error) {
    loggerObj.writeLogError(
      "getSourcesAndModels",
      error.message,
      error.statusCode || 500,
      error.stack
    );
    return res.status(500).json({ error: error.message });
  }
};

exports.getAiDashboardData = async (req, res, next) => {
  try {
    let whereCondition = `WHERE s.IsActive = 1`;
    const query = `
    SELECT 
      s.Id AS SourceId, s.RepositoryName, s.RepositoryUrl, s.ScanStatus, s.CodeBase, s.CodeBaseVersion, s.CodeBaseEdition, s.UpdatedDate, s.CreatedDate,
      m.Id AS ModelId, m.ModelName, m.Framework, m.Architecture, m.UseCase, m.RiskScore, m.Path, m.TotalParams, m.TotalLayers,
      l.Id AS LayerId, l.Name AS LayerName, l.Type AS LayerType, l.OutputShape, l.ParamsCount, l.Activation, l.Trainable,
      c.Id AS ComponentId, c.Name AS ComponentName, c.Version AS ComponentVersion, c.VersionSpec, c.Type, c.Purl, c.DependencyType, c.AliasName,
      c.Reasons, c.NpmDeprecated, c.Description AS ComponentDescription, c.EOLStatus, c.LastReleaseDate, c.PlatformEolDate, c.PlatformSupported,
      c.LatestVersion AS ComponentLatestVersion, c.Ecosystem, c.IsOutdated, c.License, c.LicenseSpdx, c.Status AS ComponentStatus
    FROM ${aiSources} s
    LEFT JOIN ${aiModelsTbl} m ON s.Id = m.SourceId AND m.IsActive = :isActive
    LEFT JOIN ${aiLayersTbl} l ON l.ModelId = m.Id AND l.IsActive = :isActive
    LEFT JOIN ${aiSbomComponents} c ON c.ScanId = s.Id AND c.IsActive = :isActive  
    ${whereCondition}
    ORDER BY s.CreatedDate DESC;
    `;

    const rows = await sequelize.query(query, {
      replacements: { isActive: 1 },
      type: sequelize.QueryTypes.SELECT,
    });

    const sourcesMap = new Map();

    rows.forEach((r) => {
      if (!sourcesMap.has(r.SourceId)) {
        sourcesMap.set(r.SourceId, {
          id: r.SourceId,
          repositoryName: r.RepositoryName,
          repositoryUrl: r.RepositoryUrl,
          scanStatus: r.ScanStatus,
          createdDate: r.CreatedDate,
          updatedDate: r.UpdatedDate,
          codeBase: r.CodeBase,
          codeBaseVersion: r.CodeBaseVersion,
          codeBaseEdition: r.CodeBaseEdition,
          dependencies: [],
          models: [],
        });
      }

      const source = sourcesMap.get(r.SourceId);

      if (
        r.ComponentId &&
        !source.dependencies.find((d) => d.id === r.ComponentId)
      ) {
        source.dependencies.push({
          id: r.ComponentId,
          name: r.ComponentName,
          version: r.ComponentVersion,
          versionSpec: r.VersionSpec,
          type: r.Type,
          purl: r.Purl,
          dependencyType: r.DependencyType,
          aliasName: r.AliasName,
          reasons: r.Reasons,
          npmDeprecated: r.NpmDeprecated,
          description: r.ComponentDescription,
          eolStatus: r.EOLStatus,
          lastReleaseDate: r.LastReleaseDate,
          platformEolDate: r.PlatformEolDate,
          platformSupported: r.PlatformSupported,
          latestVersion: r.ComponentLatestVersion,
          ecosystem: r.Ecosystem,
          isOutdated: r.IsOutdated,
          license: r.License,
          licenseSpdx: r.LicenseSpdx,
          status: r.ComponentStatus,
        });
      }

      if (r.ModelId) {
        let model = source.models.find((m) => m.id === r.ModelId);
        if (!model) {
          model = {
            id: r.ModelId,
            modelName: r.ModelName,
            framework: r.Framework,
            architecture: r.Architecture,
            useCase: r.UseCase,
            riskScore: r.RiskScore,
            path: r.Path,
            totalParams: r.TotalParams,
            totalLayers: r.TotalLayers,
            layers: [],
          };
          source.models.push(model);
        }
        if (r.LayerId && !model.layers.find((l) => l.id === r.LayerId)) {
          model.layers.push({
            id: r.LayerId,
            name: r.LayerName,
            type: r.LayerType,
            outputShape: r.OutputShape,
            paramsCount: r.ParamsCount,
            activation: r.Activation,
            trainable: r.Trainable,
          });
        }
      }
    });

    const sourcesArray = Array.from(sourcesMap.values());
    const totalSources = sourcesArray.length;
    const totalModels = sourcesArray.reduce(
      (acc, s) => acc + s.models.length,
      0
    );

    const response = {
      totalSources,
      totalModels,
      sources: sourcesArray,
    };

    return res.status(200).json(response);
  } catch (error) {
    loggerObj.writeLogError(
      "getAiDashboardData",
      error.message,
      error.statusCode || 500,
      error.stack
    );
    return res.status(500).json({ error: error.message });
  }
};

exports.getExposureData = async (req, res, next) => {
  try {
    let whereCondition = `WHERE s.IsActive = 1`;
    const query = `
      SELECT
        s.Id AS SourceId, s.RepositoryName, s.RepositoryUrl, s.ScanStatus, 
        s.CodeBase, s.CodeBaseVersion, s.CodeBaseEdition, 
        s.UpdatedDate AS SourceUpdatedDate, s.CreatedDate AS SourceCreatedDate,
        
        pii.Id AS PiiId, pii.PiiType, pii.FilePath AS PiiFilePath, pii.LineNumber AS PiiLineNumber, pii.PiiValue,
        findings.Id AS FindingId, findings.ToolName, findings.FilePath AS FindingFilePath, findings.LineNumber AS FindingLineNumber, findings.SecretOrIssue, findings.Category AS FindingCategory, findings.RiskLevel AS FindingRiskLevel,
        re.Id AS ReId, re.Endpoint, re.FilePath AS ReFilePath, re.LineNumber AS ReLineNumber, re.RiskLevel AS ReRiskLevel,
        sc.Id AS ScId, sc.FilePath AS ScFilePath, sc.SecretValue, sc.Category AS ScCategory
      FROM ${aiSources} s
      LEFT JOIN ${aiDataExposurePii} pii ON pii.ScanId = s.Id AND pii.IsActive = :isActive  
      LEFT JOIN ${aiDataExposureFindings} findings ON findings.ScanId = s.Id AND findings.IsActive = :isActive  
      LEFT JOIN ${aiDataExposureRE} re ON re.ScanId = s.Id AND re.IsActive = :isActive 
      LEFT JOIN ${aiDataExposureSC} sc ON sc.ScanId = s.Id AND sc.IsActive = :isActive
      ${whereCondition};
    `;

    const rows = await sequelize.query(query, {
      replacements: { isActive: 1 },
      type: sequelize.QueryTypes.SELECT,
    });

    const sourcesMap = new Map();

    rows.forEach((r) => {
      if (!sourcesMap.has(r.SourceId)) {
        sourcesMap.set(r.SourceId, {
          id: r.SourceId,
          repositoryName: r.RepositoryName,
          repositoryUrl: r.RepositoryUrl,
          scanStatus: r.ScanStatus,
          codeBase: r.CodeBase,
          codeBaseVersion: r.CodeBaseVersion,
          codeBaseEdition: r.CodeBaseEdition,
          createdDate: r.SourceCreatedDate,
          updatedDate: r.SourceUpdatedDate,
          pii: [],
          findings: [],
          re: [],
          sc: [],
        });
      }

      const source = sourcesMap.get(r.SourceId);

      if (r.PiiId && !source.pii.find((p) => p.id === r.PiiId)) {
        source.pii.push({
          id: r.PiiId,
          piiType: r.PiiType,
          filePath: r.PiiFilePath,
          lineNumber: r.PiiLineNumber,
          piiValue: r.PiiValue,
        });
      }

      if (r.FindingId && !source.findings.find((f) => f.id === r.FindingId)) {
        source.findings.push({
          id: r.FindingId,
          toolName: r.ToolName,
          filePath: r.FindingFilePath,
          lineNumber: r.FindingLineNumber,
          secretOrIssue: r.SecretOrIssue,
          category: r.FindingCategory,
          riskLevel: r.FindingRiskLevel,
        });
      }

      if (r.ReId && !source.re.find((reItem) => reItem.id === r.ReId)) {
        source.re.push({
          id: r.ReId,
          endpoint: r.Endpoint,
          filePath: r.ReFilePath,
          lineNumber: r.ReLineNumber,
          riskLevel: r.ReRiskLevel,
        });
      }

      if (r.ScId && !source.sc.find((scItem) => scItem.id === r.ScId)) {
        source.sc.push({
          id: r.ScId,
          filePath: r.ScFilePath,
          secretValue: r.SecretValue,
          category: r.ScCategory,
        });
      }
    });

    const sourcesArray = Array.from(sourcesMap.values());
    const totalSources = sourcesArray.length;

    const response = {
      totalSources,
      sources: sourcesArray,
    };

    return res.status(200).json(response);
  } catch (error) {
    loggerObj.writeLogError(
      "getExposureDashboardData",
      error.message,
      error.statusCode || 500,
      error.stack
    );
    return res.status(500).json({ error: error.message });
  }
};

exports.getSbomData = async (req, res, next) => {
  try {
    const whereCondition = `WHERE s.IsActive = 1`;
    const query = `
  SELECT 
    s.Id AS SourceId, s.RepositoryName, s.RepositoryUrl, s.ScanStatus, s.CreatedDate AS SourceCreatedDate, s.UpdatedDate AS SourceUpdatedDate,
    c.Id AS ComponentId, c.Name AS ComponentName, c.Version AS ComponentVersion, c.VersionSpec, c.Type, c.Purl, c.DependencyType, c.AliasName, c.Reasons, c.NpmDeprecated,
    c.Description AS ComponentDescription, c.EOLStatus, c.LastReleaseDate, c.PlatformEolDate, c.PlatformSupported, c.LatestVersion AS ComponentLatestVersion, c.Ecosystem,
    c.IsOutdated, c.License, c.LicenseSpdx, c.Status AS ComponentStatus,
    v.Id AS VulnerabilityId, v.VulnId, v.Source AS VulnerabilitySource, v.Summary AS VulnSummary, v.Details AS VulnDetails, v.CvssScore, v.CvssVector, v.Severity,
    v.Published AS VulnPublishedDate, v.Modified AS VulnModifiedDate,
    e.Id AS ExploitId, e.ExploitId AS ExploitIdentifier, e.Description AS ExploitDescription, e.Date AS ExploitDate, e.Author AS ExploitAuthor, e.Platform AS ExploitPlatform,
    e.Type AS ExploitType, e.Url AS ExploitUrl
  FROM ${aiSources} s
  LEFT JOIN ${aiSbomComponents} c ON c.ScanId = s.Id AND c.IsActive = :isActive  
  LEFT JOIN ${aiSbomVulns} v ON v.ComponentId = c.Id AND v.IsActive = :isActive
  LEFT JOIN ${aiSbomExploits} e ON e.ComponentId = c.Id AND e.IsActive = :isActive
  ${whereCondition};
`;

    const rows = await sequelize.query(query, {
      replacements: { isActive: 1 },
      type: sequelize.QueryTypes.SELECT,
    });

    const sourcesMap = new Map();

    rows.forEach((r) => {
      if (!sourcesMap.has(r.SourceId)) {
        sourcesMap.set(r.SourceId, {
          id: r.SourceId,
          repositoryName: r.RepositoryName,
          repositoryUrl: r.RepositoryUrl,
          scanStatus: r.ScanStatus,
          createdDate: r.SourceCreatedDate,
          updatedDate: r.SourceUpdatedDate,
          components: [],
          commits: [],
        });
      }

      const source = sourcesMap.get(r.SourceId);

      if (
        r.ComponentId &&
        !source.components.find((c) => c.id === r.ComponentId)
      ) {
        source.components.push({
          id: r.ComponentId,
          name: r.ComponentName,
          version: r.ComponentVersion,
          versionSpec: r.VersionSpec,
          type: r.Type,
          purl: r.Purl,
          dependencyType: r.DependencyType,
          aliasName: r.AliasName,
          reasons: r.Reasons,
          npmDeprecated: r.NpmDeprecated,
          description: r.ComponentDescription,
          eolStatus: r.EOLStatus,
          lastReleaseDate: r.LastReleaseDate,
          platformEolDate: r.PlatformEolDate,
          platformSupported: r.PlatformSupported,
          latestVersion: r.ComponentLatestVersion,
          ecosystem: r.Ecosystem,
          isOutdated: r.IsOutdated,
          license: r.License,
          licenseSpdx: r.LicenseSpdx,
          status: r.ComponentStatus,
          vulnerabilities: [],
          exploits: [],
        });
      }

      const component = source.components.find((c) => c.id === r.ComponentId);
      if (component) {
        if (
          r.VulnerabilityId &&
          !component.vulnerabilities.find((v) => v.id === r.VulnerabilityId)
        ) {
          component.vulnerabilities.push({
            id: r.VulnerabilityId,
            vulnId: r.VulnId,
            source: r.VulnerabilitySource,
            summary: r.VulnSummary,
            details: r.VulnDetails,
            cvssScore: r.CvssScore,
            cvssVector: r.CvssVector,
            severity: r.Severity,
            publishedDate: r.VulnPublishedDate,
            modifiedDate: r.VulnModifiedDate,
          });
        }

        if (
          r.ExploitId &&
          !component.exploits.find((e) => e.id === r.ExploitId)
        ) {
          component.exploits.push({
            id: r.ExploitId,
            exploitId: r.ExploitIdentifier,
            description: r.ExploitDescription,
            date: r.ExploitDate,
            author: r.ExploitAuthor,
            platform: r.ExploitPlatform,
            type: r.ExploitType,
            url: r.ExploitUrl,
          });
        }
      }
    });

    const sourcesArray = Array.from(sourcesMap.values());
    const totalSources = sourcesArray.length;
    const totalComponents = sourcesArray.reduce(
      (acc, s) => acc + s.components.length,
      0
    );

    const response = {
      totalSources,
      totalComponents,
      sources: sourcesArray,
    };

    return res.status(200).json(response);
  } catch (error) {
    console.error("getSbomData error:", error);
    return res.status(500).json({ error: error.message });
  }
};

exports.getDataRisk = async (req, res, next) => {
  try {
    let whereCondition = `WHERE s.IsActive = 1`;
    const query = `
      SELECT
        s.Id AS SourceId, s.SourceType, s.SourceUrl, s.Host, s.Port, s.Username, s.DatabaseName, s.Collection, s.SheetName, s.CreatedDate AS SourceCreatedDate, s.UpdatedDate AS SourceUpdatedDate,
        r.Id AS ScanResultId, r.Storage AS ScanStorage, r.TableName AS ScanTableName, r.ColumnName AS ScanColumnName, r.PiiType AS ScanPiiType, r.Sample AS ScanSample

      FROM ${aiDbSource} s
      LEFT JOIN ${aiDbScanResult} r
        ON r.DbSourceId = s.Id AND r.IsActive = :isActive
      
      ${whereCondition};
    `;

    const rows = await sequelize.query(query, {
      replacements: { isActive: 1 },
      type: sequelize.QueryTypes.SELECT,
    });

    const sourcesMap = new Map();

    rows.forEach((r) => {
      if (!sourcesMap.has(r.SourceId)) {
        sourcesMap.set(r.SourceId, {
          id: r.SourceId,
          sourceType: r.SourceType,
          sourceUrl: r.SourceUrl,
          host: r.Host,
          port: r.Port,
          username: r.Username,
          databaseName: r.DatabaseName,
          collection: r.Collection,
          sheetName: r.SheetName,
          createdDate: r.SourceCreatedDate,
          updatedDate: r.SourceUpdatedDate,
          scanResults: [],
        });
      }

      const source = sourcesMap.get(r.SourceId);

      if (
        r.ScanResultId &&
        !source.scanResults.find((res) => res.id === r.ScanResultId)
      ) {
        source.scanResults.push({
          id: r.ScanResultId,
          storage: r.ScanStorage,
          tableName: r.ScanTableName,
          columnName: r.ScanColumnName,
          piiType: r.ScanPiiType,
          sample: r.ScanSample,
        });
      }
    });

    const sourcesArray = Array.from(sourcesMap.values());
    const totalSources = sourcesArray.length;

    const response = {
      totalSources,
      sources: sourcesArray,
    };

    return res.status(200).json(response);
  } catch (error) {
    console.error("getDbSourceScanData error:", error);
    return res.status(500).json({ error: error.message });
  }
};

exports.getDashboardSources = async (req, res, next) => {
  try {
    const query = `
      SELECT 
        s.Id AS SourceId, s.RepositoryName, s.RepositoryUrl, s.ScanStatus, s.CodeBase, s.CodeBaseVersion,
        s.CodeBaseEdition, s.UpdatedDate, s.CreatedDate, 
        COUNT(DISTINCT c.Id) AS TotalDependencies,
        COUNT(DISTINCT v.Id) AS TotalVulnerabilities,
        COUNT(DISTINCT m.Id) AS TotalModels,

        SUM(COUNT(DISTINCT c.Id)) OVER() AS GlobalTotalDependencies,
        SUM(COUNT(DISTINCT v.Id)) OVER() AS GlobalTotalVulnerabilities,
        SUM(COUNT(DISTINCT m.Id)) OVER() AS GlobalTotalModels

      FROM ${aiSources} s
      LEFT JOIN ${aiSbomComponents} c 
        ON c.ScanId = s.Id AND c.IsActive = 1
      LEFT JOIN ${aiSbomVulns} v 
        ON v.ComponentId = c.Id AND v.IsActive = 1
      LEFT JOIN ${aiModelsTbl} m 
        ON m.ScanId = s.Id AND m.IsActive = 1
      WHERE s.IsActive = 1
      GROUP BY 
        s.Id, s.RepositoryName, s.RepositoryUrl, s.ScanStatus,
        s.CodeBase, s.CodeBaseVersion, s.CodeBaseEdition,
        s.UpdatedDate, s.CreatedDate
      ORDER BY s.CreatedDate DESC;
    `;

    const rows = await sequelize.query(query, {
      type: sequelize.QueryTypes.SELECT,
    });

    const totalDependencies = rows.length
      ? Number(rows[0].GlobalTotalDependencies)
      : 0;
    const totalVulnerabilities = rows.length
      ? Number(rows[0].GlobalTotalVulnerabilities)
      : 0;
    const totalModels = rows.length ? Number(rows[0].GlobalTotalModels) : 0;

    const sourcesArray = rows.map((r) => ({
      id: r.SourceId,
      repositoryName: r.RepositoryName,
      repositoryUrl: r.RepositoryUrl,
      scanStatus: r.ScanStatus,
      createdDate: r.CreatedDate,
      updatedDate: r.UpdatedDate,
      codeBase: r.CodeBase,
      codeBaseVersion: r.CodeBaseVersion,
      codeBaseEdition: r.CodeBaseEdition,
      totalDependencies: Number(r.TotalDependencies),
      totalVulnerabilities: Number(r.TotalVulnerabilities),
      totalModels: Number(r.TotalModels),
    }));

    return res.status(200).json({
      totalSources: sourcesArray.length,
      totalDependencies,
      totalVulnerabilities,
      totalModels,
      sources: sourcesArray,
    });
  } catch (error) {
    loggerObj.writeLogError(
      "getDashboardSources",
      error.message,
      error.statusCode || 500,
      error.stack
    );
    return res.status(500).json({ error: error.message });
  }
};

exports.getSourceDetails = async (req, res, next) => {
   try {
    let { sourceId } = req.query;

    if (!sourceId) {
      return res.status(400).json({ error: "sourceId is required." });
    }

    let whereCondition = `WHERE s.Id = :sourceId AND s.IsActive = 1`;

    let replacements = {
      sourceId: sourceId.toString(),
     };

    const query = `
      SELECT 
        s.Id AS SourceId, s.RepositoryName, s.RepositoryUrl, s.ScanStatus, s.CodeBase, s.CodeBaseVersion, s.CodeBaseEdition, s.UpdatedDate, s.CreatedDate,
        m.Id AS ModelId, m.ModelName, m.Framework, m.Architecture, m.UseCase, m.RiskScore, m.Path, m.TotalParams, m.TotalLayers,
        l.Id AS LayerId, l.Name AS LayerName, l.Type AS LayerType, l.OutputShape, l.ParamsCount, l.Activation, l.Trainable,
        c.Id AS ComponentId, c.Name AS ComponentName, c.Version AS ComponentVersion, c.VersionSpec, c.Type, c.Purl, c.DependencyType, c.AliasName,
        c.Reasons, c.NpmDeprecated, c.Description AS ComponentDescription, c.EOLStatus, c.LastReleaseDate, c.PlatformEolDate, c.PlatformSupported,
        c.LatestVersion AS ComponentLatestVersion, c.Ecosystem, c.IsOutdated, c.License, c.LicenseSpdx, c.Status AS ComponentStatus
      FROM ${aiSources} s
      LEFT JOIN ${aiModelsTbl} m ON s.Id = m.ScanId AND m.IsActive = :isActive
      LEFT JOIN ${aiLayersTbl} l ON l.ModelId = m.Id AND l.IsActive = :isActive
      LEFT JOIN ${aiSbomComponents} c ON c.ScanId = s.Id AND c.IsActive = :isActive
      ${whereCondition}
      ORDER BY s.CreatedDate DESC;
    `;

    const rows = await sequelize.query(query, {
      replacements,
      type: sequelize.QueryTypes.SELECT,
    });

    if (rows.length === 0) {
      return res.status(404).json({ error: "Source not found." });
    }

    const sourceData = {
      id: rows[0].SourceId,
      repositoryName: rows[0].RepositoryName,
      repositoryUrl: rows[0].RepositoryUrl,
      scanStatus: rows[0].ScanStatus,
      createdDate: rows[0].CreatedDate,
      updatedDate: rows[0].UpdatedDate,
      codeBase: rows[0].CodeBase,
      codeBaseVersion: rows[0].CodeBaseVersion,
      codeBaseEdition: rows[0].CodeBaseEdition,
      dependencies: [],
      models: [],
    };

    const componentsMap = new Map();
    const modelsMap = new Map();

    rows.forEach((r) => {
      if (r.ComponentId && !componentsMap.has(r.ComponentId)) {
        componentsMap.set(r.ComponentId, {
          id: r.ComponentId,
          name: r.ComponentName,
          version: r.ComponentVersion,
          versionSpec: r.VersionSpec,
          type: r.Type,
          purl: r.Purl,
          dependencyType: r.DependencyType,
          aliasName: r.AliasName,
          reasons: r.Reasons,
          npmDeprecated: r.NpmDeprecated,
          description: r.ComponentDescription,
          eolStatus: r.EOLStatus,
          lastReleaseDate: r.LastReleaseDate,
          platformEolDate: r.PlatformEolDate,
          platformSupported: r.PlatformSupported,
          latestVersion: r.ComponentLatestVersion,
          ecosystem: r.Ecosystem,
          isOutdated: r.IsOutdated,
          license: r.License,
          licenseSpdx: r.LicenseSpdx,
          status: r.ComponentStatus,
        });
      }

      if (r.ModelId) {
        let model = modelsMap.get(r.ModelId);
        if (!model) {
          model = {
            id: r.ModelId,
            modelName: r.ModelName,
            framework: r.Framework,
            architecture: r.Architecture,
            useCase: r.UseCase,
            riskScore: r.RiskScore,
            path: r.Path,
            totalParams: r.TotalParams,
            totalLayers: r.TotalLayers,
            layers: [],
          };
          modelsMap.set(r.ModelId, model);
        }

        if (r.LayerId && !model.layers.find((l) => l.id === r.LayerId)) {
          model.layers.push({
            id: r.LayerId,
            name: r.LayerName,
            type: r.LayerType,
            outputShape: r.OutputShape,
            paramsCount: r.ParamsCount,
            activation: r.Activation,
            trainable: r.Trainable,
          });
        }
      }
    });

    sourceData.dependencies = Array.from(componentsMap.values());
    sourceData.models = Array.from(modelsMap.values());

    return res.status(200).json(sourceData);
  } catch (error) {
    loggerObj.writeLogError(
      "getSourceDetails",
      error.message,
      error.statusCode || 500,
      error.stack
    );
    return res.status(500).json({ error: error.message });
  }
};

exports.getSbomReport = async (req, res, next) => {
  try {
    const query = `
      SELECT
        (SELECT COUNT(*) 
         FROM ${aiSbomComponents} c
         INNER JOIN ${aiSources} s2 ON s2.Id = c.ScanId AND s2.IsActive = 1
         WHERE c.IsActive = 1) AS TotalComponents,

        (SELECT COUNT(*) 
         FROM ${aiSbomComponents} c
         INNER JOIN ${aiSources} s2 ON s2.Id = c.ScanId AND s2.IsActive = 1
         WHERE c.IsActive = 1 AND c.Status = 'approved') AS TotalApprovedComponents,

        (SELECT COUNT(*) 
         FROM ${aiSbomComponents} c
         INNER JOIN ${aiSources} s2 ON s2.Id = c.ScanId AND s2.IsActive = 1
         WHERE c.IsActive = 1 AND c.Status = 'vulnerable & outdated') AS TotalVulnAndOutdatedComponents,

        (SELECT COUNT(*) 
         FROM ${aiSbomComponents} c
         INNER JOIN ${aiSources} s2 ON s2.Id = c.ScanId AND s2.IsActive = 1
         WHERE c.IsActive = 1 AND (c.Status = 'outdated' OR c.IsOutdated = 1)) AS TotalOutdatedComponents,

        (SELECT COUNT(*)
         FROM ${aiSbomComponents} c
         INNER JOIN ${aiSources} s2 ON s2.Id = c.ScanId AND s2.IsActive = 1
         WHERE c.IsActive = 1 AND EXISTS (
           SELECT 1 FROM ${aiSbomVulns} v 
           WHERE v.ComponentId = c.Id AND v.IsActive = 1
         )) AS TotalVulnerableComponents,

        (SELECT COUNT(*)
         FROM ${aiSbomVulns} v
         INNER JOIN ${aiSbomComponents} c ON c.Id = v.ComponentId AND c.IsActive = 1
         INNER JOIN ${aiSources} s2 ON s2.Id = c.ScanId AND s2.IsActive = 1
         WHERE v.IsActive = 1 AND v.Severity = 'Critical') AS TotalCriticalVulnerabilities,

        (SELECT COUNT(*)
         FROM ${aiSbomVulns} v
         INNER JOIN ${aiSbomComponents} c ON c.Id = v.ComponentId AND c.IsActive = 1
         INNER JOIN ${aiSources} s2 ON s2.Id = c.ScanId AND s2.IsActive = 1
         WHERE v.IsActive = 1 AND v.Severity = 'High') AS TotalHighVulnerabilities,

        (SELECT COUNT(*)
         FROM ${aiSbomVulns} v
         INNER JOIN ${aiSbomComponents} c ON c.Id = v.ComponentId AND c.IsActive = 1
         INNER JOIN ${aiSources} s2 ON s2.Id = c.ScanId AND s2.IsActive = 1
         WHERE v.IsActive = 1 AND v.Severity = 'Medium') AS TotalMediumVulnerabilities,

        (SELECT COUNT(*)
         FROM ${aiSbomVulns} v
         INNER JOIN ${aiSbomComponents} c ON c.Id = v.ComponentId AND c.IsActive = 1
         INNER JOIN ${aiSources} s2 ON s2.Id = c.ScanId AND s2.IsActive = 1
         WHERE v.IsActive = 1 AND v.Severity = 'Low') AS TotalLowVulnerabilities,

        (SELECT COUNT(DISTINCT c.License)
         FROM ${aiSbomComponents} c
         INNER JOIN ${aiSources} s2 ON s2.Id = c.ScanId AND s2.IsActive = 1
         WHERE c.IsActive = 1 AND c.License IS NOT NULL) AS DistinctLicensesCount,

        (SELECT JSON_ARRAYAGG(License) FROM (
            SELECT DISTINCT c.License
            FROM ${aiSbomComponents} c
            INNER JOIN ${aiSources} s2 ON s2.Id = c.ScanId AND s2.IsActive = 1
            WHERE c.IsActive = 1 AND c.License IS NOT NULL
        ) AS distinctLicenses) AS DistinctLicenses,

        (SELECT JSON_ARRAYAGG(JSON_OBJECT(
            'Severity', v.Severity,
            'Library', c.Name,
            'CVEId', v.VulnId,
            'CvssScore', v.CvssScore,
            'Published', v.Published,
            'Summary', v.Summary,
            'SourceName', s2.RepositoryName
          ))
         FROM ${aiSbomVulns} v
         INNER JOIN ${aiSbomComponents} c ON c.Id = v.ComponentId AND c.IsActive = 1
         INNER JOIN ${aiSources} s2 ON s2.Id = c.ScanId AND s2.IsActive = 1
         WHERE v.IsActive = 1
         ORDER BY v.Published DESC
         LIMIT 100
        ) AS VulnerabilitiesData,

        (SELECT JSON_ARRAYAGG(JSON_OBJECT(
            'ComponentName', c.Name,
            'CurrentVersion', c.Version,
            'LatestVersion', c.LatestVersion,
            'Status', c.Status,
            'License', c.License,
            'SourceName', s2.RepositoryName
          ))
         FROM ${aiSbomComponents} c
         INNER JOIN ${aiSources} s2 ON s2.Id = c.ScanId AND s2.IsActive = 1
         WHERE c.IsActive = 1
         ORDER BY c.Name ASC
         LIMIT 100
        ) AS ComponentsOverview
    `;

    const result = await sequelize.query(query, {
      type: sequelize.QueryTypes.SELECT,
    });

    if (!result.length) {
      return res.status(404).json({ error: "No data found" });
    }

    const data = result[0];

    return res.status(200).json({
      totalComponents: Number(data.TotalComponents),
      totalApprovedComponents: Number(data.TotalApprovedComponents),
      totalVulnAndOutdatedComponents: Number(data.TotalVulnAndOutdatedComponents),
      totalOutdatedComponents: Number(data.TotalOutdatedComponents),
      totalVulnerableComponents: Number(data.TotalVulnerableComponents),
      totalCriticalVulnerabilities: Number(data.TotalCriticalVulnerabilities),
      totalHighVulnerabilities: Number(data.TotalHighVulnerabilities),
      totalMediumVulnerabilities: Number(data.TotalMediumVulnerabilities),
      totalLowVulnerabilities: Number(data.TotalLowVulnerabilities),
      distinctLicensesCount: Number(data.DistinctLicensesCount),
      distinctLicenses:
        typeof data.DistinctLicenses === "string"
          ? JSON.parse(data.DistinctLicenses)
          : data.DistinctLicenses || [],
      vulnerabilitiesData: Array.isArray(data.VulnerabilitiesData)
        ? data.VulnerabilitiesData
        : JSON.parse(data.VulnerabilitiesData || "[]"),
      componentsOverview: Array.isArray(data.ComponentsOverview)
        ? data.ComponentsOverview
        : JSON.parse(data.ComponentsOverview || "[]"),
    });
  } catch (error) {
    loggerObj.writeLogError(
      "getSbomReport",
      error.message,
      error.statusCode || 500,
      error.stack
    );
    return res.status(500).json({ error: error.message });
  }
};

exports.getSbomAggregated = async (req, res, next) => {
  try {
    const totalCountsQuery = `
      SELECT
        (SELECT COUNT(DISTINCT s.Id) FROM ${aiSources} s WHERE s.IsActive = 1) AS totalSources,
        (SELECT COUNT(*) FROM ${aiSbomComponents} c INNER JOIN ${aiSources} s ON s.Id = c.SourceId AND s.IsActive = 1 WHERE c.IsActive = 1) AS totalDependencies,
        (SELECT COUNT(*) FROM ${aiSbomVulns} v INNER JOIN ${aiSbomComponents} c ON c.Id = v.ComponentId AND c.IsActive = 1 INNER JOIN ${aiSources} s ON s.Id = c.SourceId AND s.IsActive = 1 WHERE v.IsActive = 1) AS totalVulnerabilities,
        (SELECT COUNT(*) FROM ${aiSbomVulns} v WHERE v.Severity = 'Critical' AND v.IsActive = 1) AS totalCriticalVulnerabilities,
        (SELECT COUNT(*) FROM ${aiSbomComponents} c WHERE c.EOLStatus = 'EOL' AND c.IsActive = 1) AS totalEOLComponents,
        (SELECT COUNT(*) FROM ${aiSbomComponents} c WHERE c.IsOutdated = 1 AND c.IsActive = 1) AS totalOutdatedComponents,
        (SELECT COUNT(*) FROM ${aiSbomComponents} c INNER JOIN ${aiSbomVulns} v ON v.ComponentId = c.Id AND v.IsActive = 1 WHERE c.IsOutdated = 1 AND c.IsActive = 1) AS totalVulnerableAndOutdated,
        (SELECT COUNT(*) FROM ${aiSbomExploits} e INNER JOIN ${aiSbomComponents} c ON c.Id = e.ComponentId AND c.IsActive = 1 WHERE e.IsActive = 1 AND c.IsActive = 1) AS totalExploits
    `;

    const [totalCounts] = await sequelize.query(totalCountsQuery, {
      type: sequelize.QueryTypes.SELECT,
    });

    const ecosystemDistributionQuery = `
      SELECT Ecosystem, ROUND((COUNT(*) / (SELECT COUNT(*) FROM ${aiSbomComponents} WHERE IsActive = 1) * 100), 2) AS ecosystemPercent
      FROM ${aiSbomComponents}
      WHERE IsActive = 1
      GROUP BY Ecosystem
      ORDER BY ecosystemPercent DESC
      LIMIT 5
    `;

    const ecosystemDistribution = await sequelize.query(
      ecosystemDistributionQuery,
      {
        type: sequelize.QueryTypes.SELECT,
      }
    );

    const licenseDistributionQuery = `
      SELECT License, COUNT(*) AS licenseCount
      FROM ${aiSbomComponents}
      WHERE IsActive = 1
      GROUP BY License
      ORDER BY licenseCount DESC
    `;

    const licenseDistribution = await sequelize.query(
      licenseDistributionQuery,
      {
        type: sequelize.QueryTypes.SELECT,
      }
    );

    return res.status(200).json({
      totalSources: Number(totalCounts.totalSources),
      totalDependencies: Number(totalCounts.totalDependencies),
      totalVulnerabilities: Number(totalCounts.totalVulnerabilities),
      totalCriticalVulnerabilities: Number(
        totalCounts.totalCriticalVulnerabilities
      ),
      totalEOLComponents: Number(totalCounts.totalEOLComponents),
      totalOutdatedComponents: Number(totalCounts.totalOutdatedComponents),
      totalVulnerableAndOutdated: Number(
        totalCounts.totalVulnerableAndOutdated
      ),
      totalExploits: Number(totalCounts.totalExploits),
      ecosystemDistribution,
      licenseDistribution,
    });
  } catch (error) {
    loggerObj.writeLogError(
      "getSbomAggregated",
      error.message,
      error.statusCode || 500,
      error.stack
    );
    return res.status(500).json({ error: error.message });
  }
};

exports.getSourceWidgetDetails = async (req, res, next) => {
  try {
    const { sourceId } = req.body;

    if (!sourceId) {
      return res
        .status(400)
        .json({ error: "sourceId is required in request body." });
    }

    const query = `
  SELECT 
    c.Id AS ComponentId, c.Name AS ComponentName, c.Version, c.License, c.Ecosystem, c.EOLStatus, c.PlatformEolDate, c.IsOutdated,
    v.Id AS VulnerabilityId, v.Summary AS VulnerabilitySummary, v.CvssScore, v.Severity, v.Published AS VulnerabilityPublished, v.VulnId AS CVEId,
    e.Id AS ExploitId, e.Description AS ExploitDescription, e.Platform AS ExploitPlatform, e.Url AS ExploitUrl
  FROM ${aiSources} s
  LEFT JOIN ${aiSbomComponents} c ON c.ScanId = s.Id AND c.IsActive = 1  
  LEFT JOIN ${aiSbomVulns} v ON v.ComponentId = c.Id AND v.IsActive = 1
  LEFT JOIN ${aiSbomExploits} e ON e.ComponentId = c.Id AND e.IsActive = 1
  WHERE s.Id = :sourceId AND s.IsActive = 1
`;

    const rows = await sequelize.query(query, {
      replacements: { sourceId },
      type: sequelize.QueryTypes.SELECT,
    });

    const componentsMap = new Map();
    const vulnerabilities = [];
    const exploits = [];
    const eolComponents = [];
    const ecosystemCounts = {};
    const licenseCounts = {};
    const highRiskComponents = [];
    const cvssVulnerabilityReport = [];

    rows.forEach((r) => {
      if (r.ComponentId) {
        let daysUntilEOL = null;
        let criticality = null;
        if (r.PlatformEolDate) {
          const eolDate = new Date(r.PlatformEolDate);
          const today = new Date();
          daysUntilEOL = Math.ceil((eolDate - today) / (1000 * 60 * 60 * 24));

          if (daysUntilEOL < 14) criticality = "Critical";
          else if (daysUntilEOL < 30) criticality = "High";
          else criticality = "Medium";
        }

        if (!componentsMap.has(r.ComponentId)) {
          componentsMap.set(r.ComponentId, {
            id: r.ComponentId,
            name: r.ComponentName,
            version: r.Version,
            license: r.License,
            ecosystem: r.Ecosystem,
            eolStatus: r.EOLStatus,
            platformEolDate: r.PlatformEolDate,
            daysUntilEOL,
            criticality,
            isOutdated: r.IsOutdated,
          });

          if (r.Ecosystem) {
            ecosystemCounts[r.Ecosystem] =
              (ecosystemCounts[r.Ecosystem] || 0) + 1;
          }

          if (r.License) {
            licenseCounts[r.License] = (licenseCounts[r.License] || 0) + 1;
          }

          if (r.EOLStatus === "EOL" || daysUntilEOL !== null) {
            eolComponents.push({
              componentName: r.ComponentName,
              version: r.Version,
              platformEolDate: r.PlatformEolDate,
              daysUntilEOL,
              criticality,
            });
          }
        }

        if (
          r.VulnerabilityId &&
          !vulnerabilities.find((v) => v.id === r.VulnerabilityId)
        ) {
          const vuln = {
            id: r.VulnerabilityId,
            componentId: r.ComponentId,
            summary: r.VulnerabilitySummary,
            cvssScore: r.CvssScore,
            severity: r.Severity,
            published: r.VulnerabilityPublished,
            cveId: r.CVEId,
          };
          vulnerabilities.push(vuln);

          cvssVulnerabilityReport.push({
            vulnerabilitySummary: r.VulnerabilitySummary,
            repoName: "Repository Name Placeholder",
            sourceId: sourceId,
            cveId: r.CVEId,
            cvssScore: r.CvssScore,
            severity: r.Severity,
            published: r.VulnerabilityPublished,
          });

          if (r.CvssScore >= 8) {
            highRiskComponents.push({
              id: r.ComponentId,
              name: r.ComponentName,
              version: r.Version,
              cvssScore: r.CvssScore,
            });
          }
        }

        if (r.ExploitId && !exploits.find((e) => e.id === r.ExploitId)) {
          exploits.push({
            id: r.ExploitId,
            componentId: r.ComponentId,
            description: r.ExploitDescription,
            platform: r.ExploitPlatform,
            url: r.ExploitUrl,
          });
        }
      }
    });

    const ecosystemDistribution = Object.entries(ecosystemCounts).map(
      ([ecosystem, count]) => ({
        ecosystem,
        count,
      })
    );

    const licenseDistribution = Object.entries(licenseCounts).map(
      ([license, count]) => ({
        license,
        count,
      })
    );

    return res.status(200).json({
      sourceId,
      widgets: {
        components: Array.from(componentsMap.values()),
        vulnerabilities,
        exploits,
        eolComponents,
        ecosystemDistribution,
        licenseDistribution,
        highRiskComponents,
        cvssVulnerabilityReport,
      },
    });
  } catch (error) {
    loggerObj.writeLogError(
      "getSourceWidgetDetails",
      error.message,
      error.statusCode || 500,
      error.stack
    );
    return res.status(500).json({ error: error.message });
  }
};

exports.getSourceSbomSummary = async (req, res, next) => {
  try {
    let { scanId } = req.query;

    if (!scanId) {
      return res.status(400).json({ error: "scanId is required." });
    }

    const scanIdInt = parseInt(scanId, 10);
    if (Number.isNaN(scanIdInt)) {
      return res.status(400).json({ error: "scanId must be a number." });
    }

    let whereCondition = `WHERE s.Id = :scanId AND s.IsActive = :isActive`;
    let replacements = {
      scanId: scanIdInt,
      isActive: 1,
    };

    const query = `
      SELECT 
        s.Id AS ScanId, s.SourceId, s.RepositoryName, s.RepositoryUrl, s.ScanStatus, 
        s.CreatedDate AS SourceCreatedDate, s.UpdatedDate AS SourceUpdatedDate,

        c.Id AS ComponentId, c.Name AS ComponentName, c.Version AS ComponentVersion,
        c.Status AS ComponentStatus, c.License, c.LicenseSpdx, c.IsOutdated, c.Ecosystem, 
        c.UpdatedDate AS ComponentUpdatedDate,

        v.Id AS VulnerabilityId, v.VulnId, v.Severity, v.CvssScore,
        v.Published AS VulnPublishedDate, v.Summary AS VulnSummary, v.Details AS VulnDetails, v.CvssVector AS CvssVector,

        e.Id AS ExploitId, e.ExploitId AS ExploitRef, e.Description AS ExploitDescription,
        e.Platform AS ExploitPlatform, e.Url AS ExploitUrl, e.Type AS ExploitType, e.Author AS ExploitAuthor, e.Date AS ExploitDate
      FROM ${aiSources} s
      LEFT JOIN ${aiSbomComponents} c ON c.ScanId = s.Id AND c.IsActive = :isActive
      LEFT JOIN ${aiSbomVulns} v ON v.ComponentId = c.Id AND v.IsActive = :isActive
      LEFT JOIN ${aiSbomExploits} e ON e.ComponentId = c.Id AND e.IsActive = :isActive
      ${whereCondition};
    `;

    const rows = await sequelize.query(query, {
      replacements,
      type: sequelize.QueryTypes.SELECT,
    });

    if (!rows || rows.length === 0) {
      return res.status(404).json({ error: "No data found for the given scanId." });
    }

    const sourceMeta = {
      scanId: rows[0].ScanId,
      repositoryName: rows[0].RepositoryName,
      repositoryUrl: rows[0].RepositoryUrl,
      scanStatus: rows[0].ScanStatus,
      createdDate: rows[0].SourceCreatedDate,
      updatedDate: rows[0].SourceUpdatedDate,
    };

    const componentsMap = new Map();
    const vulnSummary = { critical: [], high: [], medium: [], low: [] };
    const licenseMap = {};
    const exploitPlatformMap = {};

    rows.forEach((r) => {
      if (!r.ComponentId) return;

      if (!componentsMap.has(r.ComponentId)) {
        componentsMap.set(r.ComponentId, {
          id: r.ComponentId,
          name: r.ComponentName,
          version: r.ComponentVersion,
          status: r.ComponentStatus,
          license: r.License,
          licenseSpdx: r.LicenseSpdx,
          isOutdated: !!r.IsOutdated,
          ecosystem: r.Ecosystem,
          updatedDate: r.ComponentUpdatedDate,
          vulnerabilities: [],
          exploits: [],
        });
      }

      const component = componentsMap.get(r.ComponentId);

      if (r.VulnerabilityId) {
        const vulnObj = {
          id: r.VulnerabilityId,
          vulnId: r.VulnId,                 
          cvssVector: r.CvssVector || null,
          title: r.VulnSummary || null,     
          details: r.VulnDetails || null,   
          severity: r.Severity || null,
          cvssScore: r.CvssScore || null,
          publishedDate: r.VulnPublishedDate || null,
          description: r.VulnSummary || r.VulnDetails || null,
        };

        if (!component.vulnerabilities.find((vv) => vv.id === vulnObj.id)) {
          component.vulnerabilities.push(vulnObj);
        }

        const sevKey = (r.Severity || "").toLowerCase();
        if (sevKey && vulnSummary[sevKey]) {
          vulnSummary[sevKey].push(vulnObj);
        } else if (sevKey && !vulnSummary[sevKey]) {
          
          vulnSummary[sevKey] = [vulnObj];
        }
      }

        if (r.ExploitId) {
        const exploitObj = {
          id: r.ExploitId,
          ref: r.ExploitRef || null, 
          title: r.ExploitRef || r.ExploitType || null,
          description: r.ExploitDescription || null,
          platform: r.ExploitPlatform || null,
          url: r.ExploitUrl || null,
          type: r.ExploitType || null,
          author: r.ExploitAuthor || null,
          date: r.ExploitDate || null,
        };

        if (!component.exploits.find((ee) => ee.id === exploitObj.id)) {
          component.exploits.push(exploitObj);
        }

        if (exploitObj.platform) {
          exploitPlatformMap[exploitObj.platform] = (exploitPlatformMap[exploitObj.platform] || 0) + 1;
        } else {
          exploitPlatformMap["unknown"] = (exploitPlatformMap["unknown"] || 0) + 1;
        }
      }
     
      if (r.License) {
        licenseMap[r.License] = (licenseMap[r.License] || 0) + 1;
      }
    });

    const components = Array.from(componentsMap.values());

    const response = {
      source: sourceMeta,
      componentSummary: {
        totalComponentCount: components.length,
        approved: {
          count: components.filter((c) => c.status === "approved").length,
          items: components.filter((c) => c.status === "approved"),
        },
        rejected: {
          count: components.filter((c) => c.status === "rejected").length,
          items: components.filter((c) => c.status === "rejected"),
        },
        outdated: {
          count: components.filter((c) => (c.status === "outdated" || c.isOutdated)).length,
          items: components.filter((c) => (c.status === "outdated" || c.isOutdated)),
        },
        vulnerable: {
          count: components.filter((c) => c.vulnerabilities && c.vulnerabilities.length > 0).length,
          items: components.filter((c) => c.vulnerabilities && c.vulnerabilities.length > 0),
        },
      },
      vulnerabilitySummary: {
        totalCriticalVulnerabilities: (vulnSummary.critical || []).length,
        bySeverity: {
          critical: { count: (vulnSummary.critical || []).length, items: vulnSummary.critical || [] },
          high: { count: (vulnSummary.high || []).length, items: vulnSummary.high || [] },
          medium: { count: (vulnSummary.medium || []).length, items: vulnSummary.medium || [] },
          low: { count: (vulnSummary.low || []).length, items: vulnSummary.low || [] },
        },
      },
      exploitsSummary: {
        totalExploitCount: Object.values(exploitPlatformMap).reduce((a, b) => a + b, 0),
        platformDistribution: exploitPlatformMap,
      },
      licenseSummary: {
        uniqueLicenseCount: Object.keys(licenseMap).length,
        licenseDistribution: licenseMap,
      },
      detailedComponents: components,
    };

    return res.status(200).json(response);
  } catch (error) {
    console.error("getSourceSbomSummary error:", error);
    return res.status(500).json({ error: error.message });
  }
};

exports.getTotalCountsSbom = async (req, res) => {
  try {
    let { scanId } = req.query;
    if (!scanId) return res.status(400).json({ error: "scanId is required" });

    let replacements = { scanId: parseInt(scanId, 10), isActive: 1 };

    const query = `
      SELECT 
        (SELECT COUNT(*) FROM ${aiSbomComponents} c WHERE c.ScanId = :scanId AND c.IsActive=:isActive) AS totalComponentCount,
        (SELECT COUNT(*) FROM ${aiSbomComponents} c WHERE c.ScanId = :scanId AND c.Status='approved' AND c.IsActive=:isActive) AS approved,
        (SELECT COUNT(*) FROM ${aiSbomComponents} c WHERE c.ScanId = :scanId AND c.Status='rejected' AND c.IsActive=:isActive) AS rejected,
        (SELECT COUNT(*) FROM ${aiSbomComponents} c WHERE c.ScanId = :scanId AND (c.Status='outdated' OR c.IsOutdated=1) AND c.IsActive=:isActive) AS outdated,
        (SELECT COUNT(DISTINCT c.Id) FROM ${aiSbomComponents} c 
            INNER JOIN ${aiSbomVulns} v ON v.ComponentId=c.Id 
            WHERE c.ScanId=:scanId AND c.IsActive=:isActive AND v.IsActive=:isActive) AS vulnerable,
        (SELECT COUNT(*) FROM ${aiSbomVulns} v 
            INNER JOIN ${aiSbomComponents} c ON v.ComponentId=c.Id 
            WHERE c.ScanId=:scanId AND v.IsActive=:isActive AND c.IsActive=:isActive) AS totalVulnCount,
        (SELECT COUNT(*) FROM ${aiSbomVulns} v 
            INNER JOIN ${aiSbomComponents} c ON v.ComponentId=c.Id 
            WHERE c.ScanId=:scanId AND v.Severity='unknown' AND v.IsActive=:isActive AND c.IsActive=:isActive) AS unknown,    
        (SELECT COUNT(*) FROM ${aiSbomVulns} v 
            INNER JOIN ${aiSbomComponents} c ON v.ComponentId=c.Id 
            WHERE c.ScanId=:scanId AND v.Severity='critical' AND v.IsActive=:isActive AND c.IsActive=:isActive) AS critical,
        (SELECT COUNT(*) FROM ${aiSbomVulns} v 
            INNER JOIN ${aiSbomComponents} c ON v.ComponentId=c.Id 
            WHERE c.ScanId=:scanId AND v.Severity='high' AND v.IsActive=:isActive AND c.IsActive=:isActive) AS high,
        (SELECT COUNT(*) FROM ${aiSbomVulns} v 
            INNER JOIN ${aiSbomComponents} c ON v.ComponentId=c.Id 
            WHERE c.ScanId=:scanId AND v.Severity='medium' AND v.IsActive=:isActive AND c.IsActive=:isActive) AS medium,
        (SELECT COUNT(*) FROM ${aiSbomVulns} v 
            INNER JOIN ${aiSbomComponents} c ON v.ComponentId=c.Id 
            WHERE c.ScanId=:scanId AND v.Severity='low' AND v.IsActive=:isActive AND c.IsActive=:isActive) AS low,
        (SELECT COUNT(*) FROM ${aiSbomExploits} e 
            INNER JOIN ${aiSbomComponents} c ON e.ComponentId=c.Id 
            WHERE c.ScanId=:scanId AND e.IsActive=:isActive AND c.IsActive=:isActive) AS totalExploitCount,
        (SELECT COUNT(DISTINCT c.License) FROM ${aiSbomComponents} c 
            WHERE c.ScanId=:scanId AND c.IsActive=:isActive) AS uniqueLicenseCount
    `;

    const [row] = await sequelize.query(query, { replacements, type: sequelize.QueryTypes.SELECT });

    const payload = Object.keys(row).map(k => ({ key: k, count: row[k] }));

    return sendResponse(
      res,
      "Total SBOM Counts Provided",
      payload,
      payload.reduce((sum, r) => sum + (r.count || 0), 0)
    );
  } catch (err) {
    console.error("getTotalCountsSbom error:", err);
    return res.status(500).json({ error: err.message });
  }
};

exports.getExploitPlatformDistribution = async (req, res) => {
  try {
    const { scanId } = req.query; 
    if (!scanId) return res.status(400).json({ error: "scanId is required" });

    const scanIdInt = parseInt(scanId, 10);
    if (Number.isNaN(scanIdInt)) {
      return res.status(400).json({ error: "scanId must be a number." });
    }

    const replacements = { scanId: scanIdInt, isActive: 1 };

    const query = `
      SELECT e.Platform AS platform, COUNT(*) AS count
      FROM ${aiSbomExploits} e
      INNER JOIN ${aiSbomComponents} c ON e.ComponentId = c.Id
      WHERE c.ScanId = :scanId AND e.IsActive=:isActive AND c.IsActive=:isActive
      GROUP BY e.Platform;
    `;

    const rows = await sequelize.query(query, { replacements, type: sequelize.QueryTypes.SELECT });

    const payload = rows.map(r => ({
      key: r.platform || "unknown",
      count: r.count
    }));

    return res.status(200).json({
      success: true,
      message: "Exploit Platform Distribution Provided",
      payload,
      payloadCount: payload.length
    });

  } catch (err) {
    console.error("getExploitPlatformDistribution error:", err);
    return res.status(500).json({ error: err.message });
  }
};

exports.getLicenseDistribution = async (req, res) => {
  try {
    const { scanId } = req.query;
    if (!scanId) return res.status(400).json({ error: "scanId is required" });

    const scanIdInt = parseInt(scanId, 10);
    if (Number.isNaN(scanIdInt)) {
      return res.status(400).json({ error: "scanId must be a number." });
    }

    const replacements = { scanId: scanIdInt, isActive: 1 };

    const query = `
      SELECT License AS license, COUNT(*) AS count
      FROM ${aiSbomComponents}
      WHERE ScanId=:scanId AND IsActive=:isActive
      GROUP BY License;
    `;

    const rows = await sequelize.query(query, { replacements, type: sequelize.QueryTypes.SELECT });

    const payload = rows.map(r => ({
      key: r.license || "UNKNOWN",
      count: r.count
    }));

    return res.status(200).json({
      success: true,
      message: "License Distribution Provided",
      payload,
      payloadCount: payload.length
    });

  } catch (err) {
    console.error("getLicenseDistribution error:", err);
    return res.status(500).json({ error: err.message });
  }
};

exports.getDetailedComponents = async (req, res) => {
  try {
    let { scanId, type, pageNumber, pageSize } = req.query;
    if (!scanId) return res.status(400).json({ error: "scanId is required" });

    const { limit, offset } = await paginationFunc(pageNumber, pageSize);
    let whereCondition = `WHERE s.Id = :scanId AND s.IsActive = :isActive`;
    let replacements = { scanId: parseInt(scanId, 10), isActive: 1 };

    const countQuery = `
      SELECT COUNT(DISTINCT c.Id) as total
      FROM ${aiSources} s
      LEFT JOIN ${aiSbomComponents} c ON c.ScanId = s.Id AND c.IsActive = :isActive
      ${whereCondition};
    `;
    const countResult = await sequelize.query(countQuery, { replacements, type: sequelize.QueryTypes.SELECT });
    const netCount = countResult[0]?.total || 0;

    const query = `
      SELECT 
        c.Id AS ComponentId, c.Name, c.Version, c.Status, c.License, 
        c.LicenseSpdx, c.IsOutdated, c.Ecosystem, c.UpdatedDate,
        v.Id AS VulnerabilityId, v.VulnId, 
        e.Id AS ExploitId,
        s.RepositoryName
      FROM ${aiSources} s
      LEFT JOIN ${aiSbomComponents} c ON c.ScanId = s.Id AND c.IsActive = :isActive
      LEFT JOIN ${aiSbomVulns} v ON v.ComponentId = c.Id AND v.IsActive = :isActive
      LEFT JOIN ${aiSbomExploits} e ON e.ComponentId = c.Id AND e.IsActive = :isActive
      ${whereCondition}
      LIMIT :limit OFFSET :offset;
    `;

    const rows = await sequelize.query(query, { replacements: { ...replacements, limit, offset }, type: sequelize.QueryTypes.SELECT });

    const componentsMap = new Map();
    rows.forEach(r => {
      if (!r.ComponentId) return;
      if (!componentsMap.has(r.ComponentId)) {
        componentsMap.set(r.ComponentId, {
          id: r.ComponentId,
          name: r.Name,
          version: r.Version,
          status: r.Status,
          license: r.License,
          licenseSpdx: r.LicenseSpdx,
          isOutdated: !!r.IsOutdated,
          ecosystem: r.Ecosystem,
          updatedDate: r.UpdatedDate,
          repository: r.RepositoryName,
          _vulnSet: new Set(),
          _exploitSet: new Set()
        });
      }
      const component = componentsMap.get(r.ComponentId);
      if (r.VulnerabilityId) component._vulnSet.add(r.VulnerabilityId);
      if (r.ExploitId) component._exploitSet.add(r.ExploitId);
    });

    let components = Array.from(componentsMap.values()).map(c => {
      const vulnerabilitiesCount = c._vulnSet.size;
      const exploitsCount = c._exploitSet.size;
      delete c._vulnSet;
      delete c._exploitSet;
      return { ...c, vulnerabilitiesCount, exploitsCount };
    });

    if (type) {
      if (type === "approved") components = components.filter(c => c.status === "approved");
      if (type === "rejected") components = components.filter(c => c.status === "rejected");
      if (type === "outdated") components = components.filter(c => c.status === "outdated" || c.isOutdated);
      if (type === "vulnerable") components = components.filter(c => c.vulnerabilitiesCount > 0);
    }

    return sendResponse(res, "Detailed Components Provided", components, components.length, netCount);
  } catch (err) {
    console.error("getDetailedComponents error:", err);
    return res.status(500).json({ error: err.message });
  }
};

exports.getVulnerabilitySummary = async (req, res) => {
  try {
    let { scanId, type, pageNumber, pageSize } = req.query;
    if (!scanId) return res.status(400).json({ error: "scanId is required" });

    const { limit, offset } = await paginationFunc(pageNumber, pageSize);

    let replacements = { 
      scanId: parseInt(scanId, 10), 
      isActive: 1, 
      limit, 
      offset 
    };

    let severityFilter = "";
    if (type) {
      type = type.toString().trim().toLowerCase();
      const allowedTypes = ["critical", "high", "medium", "low","unknown"];
      if (!allowedTypes.includes(type)) {
        return res.status(400).json({ error: "Invalid type parameter" });
      }
      severityFilter = "AND LOWER(v.Severity) = :type";
      replacements.type = type;
    }

    const countQuery = `
      SELECT COUNT(v.Id) as total
      FROM ${aiSbomVulns} v
      INNER JOIN ${aiSbomComponents} c ON v.ComponentId = c.Id
      WHERE c.ScanId = :scanId 
        AND v.IsActive = :isActive 
        AND c.IsActive = :isActive
        ${severityFilter};
    `;
    const countResult = await sequelize.query(countQuery, { 
      replacements, 
      type: sequelize.QueryTypes.SELECT 
    });
    const netCount = countResult[0]?.total || 0;

    const query = `
      SELECT 
        v.Id, v.VulnId, v.Severity, v.CvssScore, v.Summary, v.Details, v.Published,
        c.Id AS ComponentId, c.Name AS ComponentName
      FROM ${aiSbomVulns} v
      INNER JOIN ${aiSbomComponents} c ON v.ComponentId = c.Id
      WHERE c.ScanId = :scanId 
        AND v.IsActive = :isActive 
        AND c.IsActive = :isActive
        ${severityFilter}
      LIMIT :limit OFFSET :offset;
    `;

    const rows = await sequelize.query(query, { 
      replacements, 
      type: sequelize.QueryTypes.SELECT 
    });

    const vulns = rows.map(v => ({
      id: v.Id,
      vulnId: v.VulnId,
      severity: v.Severity,
      cvssScore: v.CvssScore,
      title: v.Summary,
      description: v.Details,
      publishedDate: v.Published,
      componentId: v.ComponentId,
      componentName: v.ComponentName
    }));

    return sendResponse(res, "Vulnerability Summary Provided", vulns, vulns.length, netCount);
  } catch (err) {
    console.error("getVulnerabilitySummary error:", err);
    return res.status(500).json({ error: err.message });
  }
};

exports.getComponentSummary = async (req, res) => {
  try {
    let { scanId, type, pageNumber, pageSize } = req.query;
    if (!scanId) return res.status(400).json({ error: "scanId is required" });

    const { limit, offset } = await paginationFunc(pageNumber, pageSize);
    let replacements = { 
      scanId: parseInt(scanId, 10), 
      isActive: 1, 
      limit, 
      offset 
    };

    let typeFilter = "";
    if (type) {
      type = type.toString().trim().replace(/^"|"$/g, '').toLowerCase();
      switch(type) {
        case "approved":
          typeFilter = "AND LOWER(c.Status) = 'approved'";
          break;
        case "rejected":
          typeFilter = "AND LOWER(c.Status) = 'rejected'";
          break;
        case "outdated":
          typeFilter = "AND (LOWER(c.Status) = 'outdated' OR c.IsOutdated = 1)";
          break;
        case "vulnerable":
          typeFilter = "AND LOWER(c.Status) = 'vulnerable'";
          break;
        case "outvuln":
          typeFilter = "AND LOWER(c.Status) = 'vulnerable & outdated'";
          break;
        default:
          return res.status(400).json({ error: "Invalid type parameter" });
      }
    }

    const countQuery = `
      SELECT COUNT(c.Id) as total
      FROM ${aiSbomComponents} c
      WHERE c.ScanId = :scanId AND c.IsActive = :isActive
      ${typeFilter};
    `;
    const countResult = await sequelize.query(countQuery, { 
      replacements, 
      type: sequelize.QueryTypes.SELECT 
    });
    const netCount = countResult[0]?.total || 0;

    const query = `
      SELECT 
        c.Id, c.Name, c.Version, c.Status, c.License, 
        c.Ecosystem, c.IsOutdated, c.UpdatedDate
      FROM ${aiSbomComponents} c
      WHERE c.ScanId = :scanId AND c.IsActive = :isActive
      ${typeFilter}
      LIMIT :limit OFFSET :offset;
    `;
    const rows = await sequelize.query(query, { 
      replacements, 
      type: sequelize.QueryTypes.SELECT 
    });

    const components = rows.map(c => ({
      id: c.Id,
      name: c.Name,
      version: c.Version,
      status: c.Status,
      license: c.License,
      ecosystem: c.Ecosystem,
      isOutdated: !!c.IsOutdated,
      updatedDate: c.UpdatedDate
    }));

    return sendResponse(res, "Component Summary Provided", components, components.length, netCount);
  } catch (err) {
    console.error("getComponentSummary error:", err);
    return res.status(500).json({ error: err.message });
  }
};

exports.getComponentVulnerabilities = async (req, res) => {
  try {
    let { scanId, componentId, pageNumber, pageSize } = req.query;
    if (!scanId) return res.status(400).json({ error: "scanId is required" });
    if (!componentId) return res.status(400).json({ error: "componentId is required" });

    const { limit, offset } = await paginationFunc(pageNumber, pageSize);
    const whereCondition = `WHERE s.Id = :scanId AND c.Id = :componentId AND s.IsActive = :isActive`;
    const replacements = { scanId: parseInt(scanId, 10), componentId: parseInt(componentId, 10), isActive: 1 };

    const countQuery = `
      SELECT COUNT(v.Id) as total
      FROM ${aiSources} s
      JOIN ${aiSbomComponents} c ON c.ScanId = s.Id AND c.IsActive = :isActive
      LEFT JOIN ${aiSbomVulns} v ON v.ComponentId = c.Id AND v.IsActive = :isActive
      ${whereCondition};
    `;
    const countResult = await sequelize.query(countQuery, { replacements, type: sequelize.QueryTypes.SELECT });
    const netCount = countResult[0]?.total || 0;

    const query = `
      SELECT
        v.Id AS VulnerabilityId,
        v.VulnId, v.Severity, v.CvssScore, v.Summary, v.Details,
        c.Id AS ComponentId, s.RepositoryName AS repository
      FROM ${aiSources} s
      JOIN ${aiSbomComponents} c ON c.ScanId = s.Id AND c.IsActive = :isActive
      LEFT JOIN ${aiSbomVulns} v ON v.ComponentId = c.Id AND v.IsActive = :isActive
      ${whereCondition}
      LIMIT :limit OFFSET :offset;
    `;

    const rows = await sequelize.query(query, { replacements: { ...replacements, limit, offset }, type: sequelize.QueryTypes.SELECT });

    const vulnerabilities = rows
      .filter(r => r.VulnerabilityId)
      .map(r => ({
        id: r.VulnerabilityId,
        vulnId: r.VulnId,
        severity: r.Severity,
        cvssScore: r.CvssScore,
        title: r.Summary,
        details: r.Details,
        componentId: r.ComponentId,
        repository: r.repository
      }));

    return sendResponse(res, "Component Vulnerabilities Provided", vulnerabilities, vulnerabilities.length, netCount);
  } catch (err) {
    console.error("getComponentVulnerabilities error:", err);
    return res.status(500).json({ error: err.message });
  }
};

exports.getComponentExploits = async (req, res) => {
  try {
    let { scanId, componentId, pageNumber, pageSize } = req.query;
    if (!scanId) return res.status(400).json({ error: "scanId is required" });
    if (!componentId) return res.status(400).json({ error: "componentId is required" });

    const { limit, offset } = await paginationFunc(pageNumber, pageSize);
    const replacements = { 
      scanId: parseInt(scanId, 10), 
      componentId: parseInt(componentId, 10), 
      isActive: 1, 
      limit, 
      offset 
    };

    const countQuery = `
      SELECT COUNT(DISTINCT e.Id) as total
      FROM ${aiSources} s
      JOIN ${aiSbomComponents} c 
        ON c.ScanId = s.Id AND c.IsActive = :isActive
      LEFT JOIN ${aiSbomExploits} e 
        ON e.ComponentId = c.Id AND e.IsActive = :isActive
      WHERE s.Id = :scanId 
        AND c.Id = :componentId 
        AND s.IsActive = :isActive;
    `;
    const countResult = await sequelize.query(countQuery, { replacements, type: sequelize.QueryTypes.SELECT });
    const netCount = countResult[0]?.total || 0;

    const query = `
      SELECT
        e.Id AS ExploitId, 
        e.ExploitId AS ExploitRef, 
        e.Description AS ExploitDescription,
        e.Platform AS ExploitPlatform, 
        e.Url AS ExploitUrl,
        c.Id AS ComponentId, 
        s.RepositoryName AS repository
      FROM ${aiSources} s
      JOIN ${aiSbomComponents} c 
        ON c.ScanId = s.Id AND c.IsActive = :isActive
      LEFT JOIN ${aiSbomExploits} e 
        ON e.ComponentId = c.Id AND e.IsActive = :isActive
      WHERE s.Id = :scanId 
        AND c.Id = :componentId 
        AND s.IsActive = :isActive
      LIMIT :limit OFFSET :offset;
    `;
    const rows = await sequelize.query(query, { replacements, type: sequelize.QueryTypes.SELECT });

    const exploits = rows
      .filter(r => r.ExploitId)
      .map(r => ({
        id: r.ExploitId,
        ref: r.ExploitRef,
        description: r.ExploitDescription,
        platform: r.ExploitPlatform,
        url: r.ExploitUrl,
        componentId: r.ComponentId,
        repository: r.repository
      }));

    return sendResponse(res, "Component Exploits Provided", exploits, exploits.length, netCount);
  } catch (err) {
    console.error("getComponentExploits error:", err);
    return res.status(500).json({ error: err.message });
  }
};

exports.getSources = async (req, res, next) => {
  try {
    const pageNumber = parseInt(req.query.pageNumber) || 1;
    const pageSize = parseInt(req.query.pageSize) || 20;
    
    const pagination = await paginationFunc(pageNumber, pageSize);
    
    const countQuery = `
      SELECT COUNT(*) as total
      FROM ${aiSources}
      WHERE IsActive = 1
    `;
    const countResult = await sequelize.query(countQuery, {
      type: sequelize.QueryTypes.SELECT,
    });
    const netCount = countResult[0]?.total || 0;

    const query = `
      SELECT *
      FROM ${aiSources}
      WHERE IsActive = 1
      ORDER BY Id ASC
      LIMIT :limit OFFSET :offset
    `;
    
    const rows = await sequelize.query(query, {
      type: sequelize.QueryTypes.SELECT,
      replacements: {
        limit: pagination.limit,
        offset: pagination.offset
      }
    });

    const sources = rows.map(source => ({
      sourceId: source.Id,
      repositoryName: source.RepositoryName,
      repositoryUrl: source.RepositoryUrl,
      scanStatus: source.ScanStatus,
      codeBase: source.CodeBase,
      codeBaseVersion: source.CodeBaseVersion,
      codeBaseEdition: source.CodeBaseEdition,
      createdDate: source.Created,
      updatedDate: source.UpdatedDate,
    }));

    return sendResponse(
      res, 
      "Sources Provided", 
      sources, 
      sources.length, 
      netCount
    );
  } catch (error) {
    console.error("getSources error:", error);
    return res.status(500).json({ error: error.message });
  }
};

exports.getAllSources = async (req, res, next) => {
  try {
    const countQuery = `
      SELECT COUNT(*) as total
      FROM ${aiSources}
      WHERE IsActive = 1
    `;
    const countResult = await sequelize.query(countQuery, {
      type: sequelize.QueryTypes.SELECT,
    });
    const netCount = countResult[0]?.total || 0;

    const query = `
      SELECT *
      FROM ${aiSources}
      WHERE IsActive = 1
      ORDER BY Id ASC
    `;
    const rows = await sequelize.query(query, {
      type: sequelize.QueryTypes.SELECT,
    });

    const sources = rows.map(source => ({
      sourceId: source.Id,
      repositoryName: source.RepositoryName,
      repositoryUrl: source.RepositoryUrl,
      scanStatus: source.ScanStatus,
      codeBase: source.CodeBase,
      codeBaseVersion: source.CodeBaseVersion,
      codeBaseEdition: source.CodeBaseEdition,
      createdDate: source.Created,
      updatedDate: source.UpdatedDate,
    }));

    return sendResponse(res, "Sources Provided", sources, sources.length, netCount);
  } catch (error) {
    console.error("getSources error:", error);
    return res.status(500).json({ error: error.message });
  }
};

exports.getSourceBias = async (req, res) => {
  try {
    const { scanId } = req.query;
    if (!scanId) {
      return res.status(400).json({ error: "scanId is required" });
    }

    const scanIdInt = parseInt(scanId, 10);
    if (Number.isNaN(scanIdInt)) {
      return res.status(400).json({ error: "scanId must be a number." });
    }

    const replacements = { scanId: scanIdInt, isActive: 1 };

    const query = `
      SELECT 
        Id AS id,
        Category AS category,
        Count AS count,
        Percentage AS percentage
      FROM ${aiRaiBias} 
      WHERE ScanId = :scanId AND IsActive = :isActive
    `;

    const rows = await sequelize.query(query, {
      replacements,
      type: sequelize.QueryTypes.SELECT,
    });

    const payload = rows.map(r => ({
      id: r.id,
      category: r.category,
      count: r.count,
      percentage: r.percentage,
    }));

    return res.status(200).json({
      success: true,
      message: "Bias Data Provided",
      payload,
      payloadCount: payload.length,
    });
  } catch (err) {
    console.error("getLicenseDistribution error:", err);
    return res.status(500).json({ error: err.message });
  }
};

exports.getAllDbSources = async (req, res) => {
  try {
    const query = `
      SELECT 
        Id, SourceType, SourceUrl, Host, Port, Username, DatabaseName, 
        Collection, SheetName, IsActive, CreatedDate, UpdatedDate
      FROM ${aiDbSources}
      WHERE IsActive = :isActive
    `;
    const replacements = { isActive: 1 };
    const results = await sequelize.query(query, {
      replacements,
      type: sequelize.QueryTypes.SELECT,
    });
    return res.status(200).json({
      success: true,
      message: "All Active DB Sources",
      payloadCount: results.length,
      payload: results,
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};

exports.getAccountabilityResults = async (req, res) => {
  try {
    const { scanId } = req.query;
    if (!scanId) return res.status(400).json({ error: "scanId is required" });

    const scanIdInt = parseInt(scanId, 10);
    if (Number.isNaN(scanIdInt)) {
      return res.status(400).json({ error: "scanId must be a number." });
    }

    const query = `
      SELECT 
        a.Id, a.ScanId, s.RepositoryName, s.RepositoryUrl,
        a.RepoPath, a.AccountabilityScore, a.AccountabilityLevel, 
        a.TotalContributors, a.ContributorNames, a.AnalyzedAt,
        a.IsActive, a.CreatedDate, a.UpdatedDate 
        FROM ${aiAccountabilityResults} a
      JOIN ${aiSources} s ON a.ScanId = s.Id
      WHERE a.ScanId = :scanId
        AND a.IsActive = :isActive
    `;

    const replacements = { scanId: scanIdInt, isActive: 1 };

    const results = await sequelize.query(query, {
      replacements,
      type: sequelize.QueryTypes.SELECT,
    });

    return res.status(200).json({
      success: true,
      message: "Accountability Results by ScanId",
      payloadCount: results.length,
      payload: results,
    });
  } catch (err) {
    console.error("getAccountabilityResults error:", err);
    return res.status(500).json({ error: err.message });
  }
};

exports.getPrivacySecurityResults = async (req, res) => {
  try {
    const { dbSourceId, pageNumber, pageSize, type } = req.query;
    if (!dbSourceId) return res.status(400).json({ error: "dbSourceId is required" });

    const dbSourceIdInt = parseInt(dbSourceId, 10);
    if (Number.isNaN(dbSourceIdInt)) {
      return res.status(400).json({ error: "dbSourceId must be a number." });
    }

    const { limit, offset } = await paginationFunc(pageNumber, pageSize);

    let condition = "";
    const replacements = { dbSourceId: dbSourceIdInt, isActive: 1, limit, offset };

    if (type) {
      const t = type.toLowerCase();
      if (t === "not_encrypted") {
        condition = "AND Strength = :val1";
        replacements.val1 = 0.0;
      } else if (t === "low_encryption") {
        condition = "AND Strength > :val1 AND Strength <= :val2";
        replacements.val1 = 0.0;
        replacements.val2 = 0.3;
      } else if (t === "medium_encryption") {
        condition = "AND Strength > :val1 AND Strength <= :val2";
        replacements.val1 = 0.3;
        replacements.val2 = 0.6;
      } else if (t === "high_encryption") {
        condition = "AND Strength > :val1 AND Strength <= :val2";
        replacements.val1 = 0.6;
        replacements.val2 = 1.0;
      } else if (t === "encrypted") {
        condition = "AND Strength > :val1";
        replacements.val1 = 0.0;
      }
    }


    const dataQuery = `
      SELECT Id, DbId, TableName, ColumnName, Strength,
             IsActive, CreatedDate, UpdatedDate, EncryptionRatio
      FROM ${aiDbPrivacySecurity}
      WHERE DbId = :dbSourceId AND IsActive = :isActive ${condition}
      LIMIT :limit OFFSET :offset
    `;

    const countQuery = `
      SELECT COUNT(*) AS total
      FROM ${aiDbPrivacySecurity}
      WHERE DbId = :dbSourceId AND IsActive = :isActive ${condition}
    `;

    const [data, countResult] = await Promise.all([
      sequelize.query(dataQuery, { replacements, type: sequelize.QueryTypes.SELECT }),
      sequelize.query(countQuery, { replacements, type: sequelize.QueryTypes.SELECT })
    ]);

    const netCount = parseInt(countResult[0]?.total || 0, 10);

    return res.status(200).json({
      success: true,
      message: "Privacy & Security Results by DbSourceId",
      netCount,
      payloadCount: data.length,
      payload: data,
    });
  } catch (err) {
    console.error("getPrivacySecurityResults error:", err);
    return res.status(500).json({ error: err.message });
  }
};

exports.getApiCallsByScanId = async (req, res, next) => {
  try {
    const { scanId } = req.query;

    if (!scanId) {
      return res.status(400).json({
        success: false,
        message: "Missing required parameter: scanId",
        payload: [],
        payloadCount: 0,
      });
    }

    const query = `
      SELECT 
        ac.Id AS ApiCallId,
        ac.Library,
        ac.Method,
        ac.FullCall,
        ac.LineNumber,
        ac.FunctionName,
        ac.Arguments,
        ac.CreatedDate,
        ac.IsActive
      FROM ${aiApiCalls} ac
      WHERE ac.ScanId = :scanId AND ac.IsActive = 1
      ORDER BY ac.CreatedDate DESC
    `;

    const rows = await sequelize.query(query, {
      replacements: { scanId },
      type: sequelize.QueryTypes.SELECT,
    });

    return res.status(200).json({
      success: true,
      message: rows.length
        ? "API Calls fetched successfully"
        : "No API Calls found for this scanId",
      payload: rows,
      payloadCount: rows.length,
    });
  } catch (error) {
    loggerObj.writeLogError(
      "getApiCallsByScanId",
      error.message,
      error.statusCode || 500,
      error.stack
    );
    return res.status(500).json({
      success: false,
      message: "Internal server error",
      payload: [],
      payloadCount: 0,
    });
  }
};

exports.getIacFindingsSummary = async (req, res, next) => {
  try {
    const { scanId } = req.query;

    if (!scanId) {
      return res.status(400).json({
        success: false,
        message: "Missing required parameter: scanId",
        payload: [],
        payloadCount: 0,
      });
    }

    const query = `
      SELECT 
        FindingType,
        Severity,
        COUNT(*) AS Count
      FROM ${aiIacFindings}
      WHERE ScanId = :scanId AND IsActive = 1
      GROUP BY FindingType, Severity
    `;

    const rows = await sequelize.query(query, {
      replacements: { scanId },
      type: sequelize.QueryTypes.SELECT,
    });

    const summaryMap = {};
    rows.forEach((row) => {
      if (!summaryMap[row.FindingType]) {
        summaryMap[row.FindingType] = {
          FindingType: row.FindingType,
          Critical: 0,
          High: 0,
          Medium: 0,
          Low: 0,
          None: 0,
        };
      }

      const sev = row.Severity ? row.Severity.toLowerCase() : "none";

      if (sev.includes("critical"))
        summaryMap[row.FindingType].Critical += parseInt(row.Count);
      else if (sev.includes("high"))
        summaryMap[row.FindingType].High += parseInt(row.Count);
      else if (sev.includes("medium"))
        summaryMap[row.FindingType].Medium += parseInt(row.Count);
      else if (sev.includes("low"))
        summaryMap[row.FindingType].Low += parseInt(row.Count);
      else summaryMap[row.FindingType].None += parseInt(row.Count);
    });

    const payload = Object.values(summaryMap);

    return res.status(200).json({
      success: true,
      message: payload.length
        ? "IaC Findings summary fetched successfully"
        : "No IaC findings found for this scanId",
      payload,
      payloadCount: payload.length,
    });
  } catch (error) {
    console.error("Error in getIacFindingsSummary:", error);
    loggerObj.writeLogError(
      "getIacFindingsSummary",
      error.message,
      error.statusCode || 500,
      error.stack
    );
    return res.status(500).json({
      success: false,
      message: `Internal server error: ${error.message}`,
      payload: [],
      payloadCount: 0,
    });
  }
};

exports.getModelsData = async (req, res, next) => {
  try {
    let { pageNumber, pageSize, scanId } = req.query;
    if (!scanId) {
      return res.status(400).json({
        success: false,
        message: "Missing required parameter: scanId",
        payload: [],
        payloadCount: 0,
      });
    }

    const { limit, offset } = await paginationFunc(pageNumber, pageSize);
    const countQuery = `
      SELECT COUNT(*) AS total
      FROM ${aiModelsTbl}
      WHERE IsActive = 1 AND ScanId = :scanId;
    `;
    const countResult = await sequelize.query(countQuery, {
      replacements: { scanId },
      type: sequelize.QueryTypes.SELECT,
    });
    const netCount = countResult[0]?.total || 0;

    const modelsQuery = `
      SELECT 
        Id AS ModelId, ModelName, TotalParams, RiskScore, Framework, Architecture,
        TotalLayers, Stage, UseCase, Path, IsActive AS ModelActive
      FROM ${aiModelsTbl}
      WHERE IsActive = 1 AND ScanId = :scanId
      ORDER BY UpdatedDate DESC
      LIMIT :limit OFFSET :offset;
    `;
    const models = await sequelize.query(modelsQuery, {
      replacements: { scanId, limit, offset },
      type: sequelize.QueryTypes.SELECT,
    });

    if (!models.length) {
      return sendResponse(res, "No models found", [], 0, netCount);
    }

    const modelIds = models.map((m) => m.ModelId);
    const layersQuery = `
      SELECT 
        Id AS LayerId, ModelId, Name AS LayerName, Type AS LayerType, ParamsCount, IsActive
      FROM ${aiLayersTbl}
      WHERE IsActive = 1 AND ModelId IN (:modelIds);
    `;
    const layers = await sequelize.query(layersQuery, {
      replacements: { modelIds },
      type: sequelize.QueryTypes.SELECT,
    });

    const layersByModel = {};
    layers.forEach((l) => {
      if (!layersByModel[l.ModelId]) layersByModel[l.ModelId] = [];
      layersByModel[l.ModelId].push({
        key: l.LayerName,
        label: l.LayerName,
        type: l.LayerType,
        params: {
          paramscount: l.ParamsCount ?? 0,
          trainable: l.Trainable ? 1 : 0,
        },
        ...(l.ParamsCount
          ? { parameters: parseInt(l.ParamsCount, 10) || 0 }
          : {}),
      });
    });

    const modelsData = models.map((m, idx) => ({
      no: offset + idx + 1,
      models: m.ModelName,
      TotalParams: m.TotalParams || "N/A",
      RiskScore: m.RiskScore || "N/A",
      Framework: m.Framework || "N/A",
      Architecture: m.Architecture || "N/A",
      TotalLayers: m.TotalLayers || "N/A",
      Stage: m.Stage || "N/A",
      UseCase: m.UseCase || "N/A",
    }));

    const modelDetails = {};
    const modelLayers = {};

    models.forEach((m) => {
      const ls = layersByModel[m.ModelId] || [];
      let totalParamsFromLayers = 0;

      ls.forEach((l) => {
        if (l.parameters)
          totalParamsFromLayers += parseInt(l.parameters, 10) || 0;
      });

      const finalParams =
        m.TotalParams && parseInt(m.TotalParams, 10) > 0
          ? parseInt(m.TotalParams, 10)
          : totalParamsFromLayers;

      modelDetails[m.ModelName] = {
        framework: m.Framework || "Unknown",
        file_path: m.Path || "",
        use_case: m.UseCase || "Unknown",
        total_parameters: finalParams || 0,
      };

      modelLayers[m.ModelName] = ls;
    });

    const payload = { modelsData, modelDetails, modelLayers };

    return sendResponse(
      res,
      "Models data fetched successfully",
      payload,
      models.length,
      netCount
    );
  } catch (error) {
    loggerObj.writeLogError(
      "getModelsData",
      error.message,
      error.statusCode || 500,
      error.stack
    );
    return res.status(500).json({ error: error.message });
  }
};

exports.getPiiData = async (req, res, next) => {
  try {
    const { scanId } = req.query;

    if (!scanId) {
      return res.status(400).json({
        success: false,
        message: "scanId is required",
        payload: null,
        payloadCount: 0,
      });
    }

    const query = `
      SELECT
        pii.Id AS PiiId, 
        pii.PiiType, 
        pii.FilePath AS PiiFilePath, 
        pii.LineNumber AS PiiLineNumber, 
        pii.PiiValue,
        pii.CreatedDate,
        pii.UpdatedDate,
        src.RepositoryName
      FROM ${aiDataExposurePii} pii
      INNER JOIN ${aiSources} src ON src.Id = pii.ScanId
      WHERE pii.ScanId = :scanId 
        AND pii.IsActive = :isActive
        AND src.IsActive = :isActive
    `;

    const rows = await sequelize.query(query, {
      replacements: { scanId: scanId, isActive: 1 },
      type: sequelize.QueryTypes.SELECT,
    });

    const piiData = rows.map((row) => ({
      id: row.PiiId,
      repositoryName: row.RepositoryName,
      piiType: row.PiiType,
      filePath: row.PiiFilePath,
      lineNumber: row.PiiLineNumber,
      piiValue: row.PiiValue,
      createdDate: row.CreatedDate,
      updatedDate: row.UpdatedDate,
    }));

    return res.status(200).json({
      success: true,
      message: "PII data retrieved successfully",
      payload: {
        scanId: scanId,
        repositoryName: piiData.length ? piiData[0].repositoryName : null,
        pii: piiData,
      },
      payloadCount: piiData.length,
    });
  } catch (error) {
    loggerObj.writeLogError(
      "getPiiData",
      error.message,
      error.statusCode || 500,
      error.stack
    );
    return res.status(500).json({
      success: false,
      message: error.message,
      payload: null,
      payloadCount: 0,
    });
  }
};

exports.getFindingsData = async (req, res, next) => {
  try {
    const { scanId } = req.query;

    if (!scanId) {
      return res.status(400).json({
        success: false,
        message: "scanId is required",
        payload: null,
        payloadCount: 0,
      });
    }

    const query = `
      SELECT
        findings.Id AS FindingId, 
        findings.ToolName, 
        findings.FilePath AS FindingFilePath, 
        findings.LineNumber AS FindingLineNumber, 
        findings.SecretOrIssue, 
        findings.Category AS FindingCategory, 
        findings.RiskLevel AS FindingRiskLevel,
        findings.CreatedDate,
        findings.UpdatedDate
      FROM ${aiDataExposureFindings} findings
      WHERE findings.ScanId = :scanId AND findings.IsActive = :isActive
    `;

    const rows = await sequelize.query(query, {
      replacements: { scanId: scanId, isActive: 1 },
      type: sequelize.QueryTypes.SELECT,
    });

    const findingsData = rows.map((row) => ({
      id: row.FindingId,
      toolName: row.ToolName,
      filePath: row.FindingFilePath,
      lineNumber: row.FindingLineNumber,
      secretOrIssue: row.SecretOrIssue,
      category: row.FindingCategory,
      riskLevel: row.FindingRiskLevel,
      createdDate: row.CreatedDate,
      updatedDate: row.UpdatedDate,
    }));

    return res.status(200).json({
      success: true,
      message: "Findings data retrieved successfully",
      payload: {
        scanId: scanId,
        findings: findingsData,
      },
      payloadCount: findingsData.length,
    });
  } catch (error) {
    loggerObj.writeLogError(
      "getFindingsData",
      error.message,
      error.statusCode || 500,
      error.stack
    );
    return res.status(500).json({
      success: false,
      message: error.message,
      payload: null,
      payloadCount: 0,
    });
  }
};

exports.getReData = async (req, res, next) => {
  try {
    const { scanId } = req.query;

    if (!scanId) {
      return res.status(400).json({
        success: false,
        message: "scanId is required",
        payload: null,
        payloadCount: 0,
      });
    }

    const query = `
      SELECT
        re.Id AS ReId, 
        re.Endpoint, 
        re.FilePath AS ReFilePath, 
        re.LineNumber AS ReLineNumber, 
        re.RiskLevel AS ReRiskLevel,
        re.CreatedDate,
        re.UpdatedDate
      FROM ${aiDataExposureRE} re
      WHERE re.ScanId = :scanId AND re.IsActive = :isActive
    `;

    const rows = await sequelize.query(query, {
      replacements: { scanId: scanId, isActive: 1 },
      type: sequelize.QueryTypes.SELECT,
    });

    const reData = rows.map((row) => ({
      id: row.ReId,
      endpoint: row.Endpoint,
      filePath: row.ReFilePath,
      lineNumber: row.ReLineNumber,
      riskLevel: row.ReRiskLevel,
      createdDate: row.CreatedDate,
      updatedDate: row.UpdatedDate,
    }));

    return res.status(200).json({
      success: true,
      message: "RE data retrieved successfully",
      payload: {
        scanId: scanId,
        re: reData,
      },
      payloadCount: reData.length,
    });
  } catch (error) {
    loggerObj.writeLogError(
      "getReData",
      error.message,
      error.statusCode || 500,
      error.stack
    );
    return res.status(500).json({
      success: false,
      message: error.message,
      payload: null,
      payloadCount: 0,
    });
  }
};

exports.getScData = async (req, res, next) => {
  try {
    const { scanId } = req.query;

    if (!scanId) {
      return res.status(400).json({
        success: false,
        message: "scanId is required",
        payload: null,
        payloadCount: 0,
      });
    }

    const query = `
      SELECT
        sc.Id AS ScId, 
        sc.FilePath AS ScFilePath, 
        sc.SecretValue, 
        sc.Category AS ScCategory,
        sc.CreatedDate,
        sc.UpdatedDate
      FROM ${aiDataExposureSC} sc
      WHERE sc.ScanId = :scanId AND sc.IsActive = :isActive
    `;

    const rows = await sequelize.query(query, {
      replacements: { scanId: scanId, isActive: 1 },
      type: sequelize.QueryTypes.SELECT,
    });

    const scData = rows.map((row) => ({
      id: row.ScId,
      filePath: row.ScFilePath,
      secretValue: row.SecretValue,
      category: row.ScCategory,
      createdDate: row.CreatedDate,
      updatedDate: row.UpdatedDate,
    }));

    return res.status(200).json({
      success: true,
      message: "SC data retrieved successfully",
      payload: {
        scanId: scanId,
        sc: scData,
      },
      payloadCount: scData.length,
    });
  } catch (error) {
    loggerObj.writeLogError(
      "getScData",
      error.message,
      error.statusCode || 500,
      error.stack
    );
    return res.status(500).json({
      success: false,
      message: error.message,
      payload: null,
      payloadCount: 0,
    });
  }
};

exports.getAllDbSources = async (req, res, next) => {
  try {
    const query = `
      SELECT 
        Id, SourceType, SourceUrl, Host, Port, Username, 
        CASE 
          WHEN Password IS NOT NULL AND Password != '' THEN '••••••••'
          ELSE ''
        END as Password,
        DatabaseName, Collection, CreatedDate, UpdatedDate
      FROM ${aiDbSource}
      WHERE IsActive = :isActive
    `;

    const rows = await sequelize.query(query, {
      replacements: { isActive: 1 },
      type: sequelize.QueryTypes.SELECT,
    });

    const sources = rows.map((row) => ({
      Id: row.Id,
      SourceType: row.SourceType,
      SourceUrl: row.SourceUrl,
      Host: row.Host,
      Port: row.Port,
      Username: row.Username,
      Password: row.Password,
      DatabaseName: row.DatabaseName,
      Collection: row.Collection,
      CreatedDate: row.CreatedDate,
      UpdatedDate: row.UpdatedDate,
    }));

    return res.status(200).json({
      success: true,
      message: "Sources retrieved successfully",
      payload: {
        sources: sources,
      },
      payloadCount: sources.length,
    });
  } catch (error) {
    loggerObj.writeLogError(
      "getAllSources",
      error.message,
      error.statusCode || 500,
      error.stack
    );
    return res.status(500).json({
      success: false,
      message: error.message,
      payload: null,
      payloadCount: 0,
    });
  }
};

exports.getAllDbScanResults = async (req, res, next) => {
  try {
    const query = `
      SELECT 
        Id, DbSourceId, Storage, TableName, ColumnName, 
        PiiType, Sample, IsActive as Validated,
        CreatedDate, UpdatedDate
      FROM ${aiDbScanResult}
      WHERE IsActive = :isActive
    `;

    const rows = await sequelize.query(query, {
      replacements: { isActive: 1 },
      type: sequelize.QueryTypes.SELECT,
    });

    const results = rows.map((row) => ({
      Id: row.Id,
      DbSourceId: row.DbSourceId,
      Storage: row.Storage,
      TableName: row.TableName,
      ColumnName: row.ColumnName,
      PiiType: row.PiiType,
      Sample: row.Sample,
      Validated: row.Validated,
      CreatedDate: row.CreatedDate,
      UpdatedDate: row.UpdatedDate,
    }));

    return res.status(200).json({
      success: true,
      message: "Scan results retrieved successfully",
      payload: {
        results: results,
      },
      payloadCount: results.length,
    });
  } catch (error) {
    loggerObj.writeLogError(
      "getAllScanResults",
      error.message,
      error.statusCode || 500,
      error.stack
    );
    return res.status(500).json({
      success: false,
      message: error.message,
      payload: null,
      payloadCount: 0,
    });
  }
};

exports.getDbStats = async (req, res, next) => {
  try {
    const totalSourcesQuery = `
      SELECT COUNT(*) as totalSources 
      FROM ${aiDbSource} 
      WHERE IsActive = 1
    `;

    const totalPiiColumnsQuery = `
      SELECT COUNT(*) as totalPiiColumns 
      FROM ${aiDbScanResult} 
      WHERE IsActive = 1
    `;

    const sourcePiiDataQuery = `
      SELECT 
        s.DatabaseName as sourceName,
        COUNT(sr.Id) as piiCount,
        (SELECT COUNT(*) FROM ${aiDbScanResult} WHERE DbSourceId = s.Id AND IsActive = 1) as totalColumns,
        (SELECT COUNT(*) FROM ${aiDbScanResult} WHERE DbSourceId = s.Id AND IsActive = 1) - COUNT(sr.Id) as nonPiiCount
      FROM ${aiDbSource} s
      LEFT JOIN ${aiDbScanResult} sr ON s.Id = sr.DbSourceId AND sr.IsActive = 1
      WHERE s.IsActive = 1
      GROUP BY s.Id, s.DatabaseName
    `;

    const piiTypeDistributionQuery = `
      SELECT 
        PiiType,
        COUNT(*) as count
      FROM ${aiDbScanResult}
      WHERE IsActive = 1
      GROUP BY PiiType
      ORDER BY count DESC
    `;

    const sourceWisePiiCountQuery = `
      SELECT 
        s.DatabaseName as sourceName,
        COUNT(sr.Id) as piiCount
      FROM ${aiDbSource} s
      LEFT JOIN ${aiDbScanResult} sr ON s.Id = sr.DbSourceId AND sr.IsActive = 1
      WHERE s.IsActive = 1
      GROUP BY s.Id, s.DatabaseName
      ORDER BY piiCount DESC
    `;

    const [
      totalSourcesResult,
      totalPiiColumnsResult,
      sourcePiiData,
      piiTypeDistribution,
      sourceWisePiiCount,
    ] = await Promise.all([
      sequelize.query(totalSourcesQuery, { type: sequelize.QueryTypes.SELECT }),
      sequelize.query(totalPiiColumnsQuery, {
        type: sequelize.QueryTypes.SELECT,
      }),
      sequelize.query(sourcePiiDataQuery, {
        type: sequelize.QueryTypes.SELECT,
      }),
      sequelize.query(piiTypeDistributionQuery, {
        type: sequelize.QueryTypes.SELECT,
      }),
      sequelize.query(sourceWisePiiCountQuery, {
        type: sequelize.QueryTypes.SELECT,
      }),
    ]);

    const categories = sourcePiiData.map(
      (item) => item.sourceName || "Unknown"
    );
    const piiData = sourcePiiData.map((item) => item.piiCount || 0);
    const nonPiiData = sourcePiiData.map((item) => item.nonPiiCount || 0);

    const counts = [
      {
        key: "totalSources",
        count: totalSourcesResult[0].totalSources,
      },
      {
        key: "totalPiiColumns",
        count: totalPiiColumnsResult[0].totalPiiColumns,
      },
    ];

    sourceWisePiiCount.forEach((source, index) => {
      counts.push({
        key: `source_${index + 1}_piiCount`,
        count: source.piiCount,
        sourceName: source.sourceName,
      });
    });

    piiTypeDistribution.forEach((piiType) => {
      counts.push({
        key: `piiType_${piiType.PiiType.replace(/\s+/g, "_")}`,
        count: piiType.count,
        piiType: piiType.PiiType,
      });
    });

    return res.status(200).json({
      success: true,
      message: "Dashboard statistics retrieved successfully",
      payload: {
        counts: counts,
        graphs: {
          sourceVsPii: {
            categories: categories,
            series: [
              {
                name: "PII Data",
                data: piiData,
              },
              {
                name: "Non-PII Data",
                data: nonPiiData,
              },
            ],
          },
          piiTypeDistribution: piiTypeDistribution,
          sourceWisePiiCount: sourceWisePiiCount,
        },
      },
      payloadCount: counts.length,
    });
  } catch (error) {
    loggerObj.writeLogError(
      "getDashboardStats",
      error.message,
      error.statusCode || 500,
      error.stack
    );
    return res.status(500).json({
      success: false,
      message: error.message,
      payload: null,
      payloadCount: 0,
    });
  }
};

exports.getDbSourceDetails = async (req, res, next) => {
  try {
    const { sourceId } = req.query;

    if (!sourceId) {
      return res.status(400).json({
        success: false,
        message: "sourceId is required",
        payload: null,
        payloadCount: 0,
      });
    }

    const sourceQuery = `
      SELECT 
        Id, SourceType, SourceUrl, Host, Port, Username, 
        CASE 
          WHEN Password IS NOT NULL AND Password != '' THEN '••••••••'
          ELSE ''
        END as Password,
        DatabaseName, Collection, CreatedDate, UpdatedDate
      FROM ${aiDbSource}
      WHERE Id = :sourceId AND IsActive = :isActive
    `;

    const sourceResult = await sequelize.query(sourceQuery, {
      replacements: { sourceId: sourceId, isActive: 1 },
      type: sequelize.QueryTypes.SELECT,
    });

    if (sourceResult.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Source not found",
        payload: null,
        payloadCount: 0,
      });
    }

    const statsQuery = `
      SELECT 
        COUNT(*) as totalPiiColumns,
        SUM(CASE WHEN ps.EncryptionRatio > 0 THEN 1 ELSE 0 END) as encryptedCount,
        SUM(CASE WHEN ps.EncryptionRatio = 0 OR ps.EncryptionRatio IS NULL THEN 1 ELSE 0 END) as nonEncryptedCount,
        CASE 
          WHEN COUNT(*) > 0 THEN 
            ROUND((SUM(CASE WHEN ps.EncryptionRatio > 0 THEN 1 ELSE 0 END) * 100.0 / COUNT(*)), 2)
          ELSE 0 
        END as encryptionRate
      FROM ${aiDbScanResult} sr
      LEFT JOIN ${aiDbPrivacySecurity} ps ON sr.DbSourceId = ps.DbId AND sr.TableName = ps.TableName AND sr.ColumnName = ps.ColumnName
      WHERE sr.DbSourceId = :sourceId AND sr.IsActive = 1
    `;

    const statsResult = await sequelize.query(statsQuery, {
      replacements: { sourceId: sourceId },
      type: sequelize.QueryTypes.SELECT,
    });

    const resultsQuery = `
      SELECT 
        sr.Id,
        sr.TableName,
        sr.ColumnName,
        sr.PiiType,
        sr.Sample,
        CASE 
          WHEN ps.EncryptionRatio > 0 THEN 'Encrypted'
          ELSE 'Plain Text'
        END as Status,
        ps.EncryptionRatio,
        ps.Strength,
        sr.CreatedDate,
        sr.UpdatedDate
      FROM ${aiDbScanResult} sr
      LEFT JOIN ${aiDbPrivacySecurity} ps ON sr.DbSourceId = ps.DbId AND sr.TableName = ps.TableName AND sr.ColumnName = ps.ColumnName
      WHERE sr.DbSourceId = :sourceId AND sr.IsActive = 1
      ORDER BY sr.TableName, sr.ColumnName
    `;

    const results = await sequelize.query(resultsQuery, {
      replacements: { sourceId: sourceId },
      type: sequelize.QueryTypes.SELECT,
    });

    const sourceDetails = {
      Id: sourceResult[0].Id,
      SourceType: sourceResult[0].SourceType,
      SourceUrl: sourceResult[0].SourceUrl,
      Host: sourceResult[0].Host,
      Port: sourceResult[0].Port,
      Username: sourceResult[0].Username,
      Password: sourceResult[0].Password,
      DatabaseName: sourceResult[0].DatabaseName,
      Collection: sourceResult[0].Collection,
      CreatedDate: sourceResult[0].CreatedDate,
      UpdatedDate: sourceResult[0].UpdatedDate,
    };

    const statistics = {
      totalPiiColumns: statsResult[0].totalPiiColumns,
      encrypted: statsResult[0].encryptedCount,
      nonEncrypted: statsResult[0].nonEncryptedCount,
      encryptionRate: statsResult[0].encryptionRate,
    };

    const detailedResults = results.map((row) => ({
      Id: row.Id,
      TableName: row.TableName,
      ColumnName: row.ColumnName,
      PiiType: row.PiiType,
      Sample: row.Sample,
      Status: row.Status,
      EncryptionRatio: row.EncryptionRatio,
      Strength: row.Strength,
      CreatedDate: row.CreatedDate,
      UpdatedDate: row.UpdatedDate,
    }));

    return res.status(200).json({
      success: true,
      message: "Source details retrieved successfully",
      payload: {
        sourceDetails: sourceDetails,
        statistics: statistics,
        results: detailedResults,
      },
      payloadCount: detailedResults.length,
    });
  } catch (error) {
    loggerObj.writeLogError(
      "getSourceDetails",
      error.message,
      error.statusCode || 500,
      error.stack
    );
    return res.status(500).json({
      success: false,
      message: error.message,
      payload: null,
      payloadCount: 0,
    });
  }
};

exports.getAdHocResults = async (req, res, next) => {
  const adHocSourceId = req.query.adhocSourceId;
  if (!adHocSourceId) {
    return res.status(400).json({ error: "adhocSourceId is required" });
  }
  replacements = { adhocSourceId: adHocSourceId, isActive: 1 };

  try {
    query = `SELECT Id, adhocSourceId, RunId,
  ProbeClassname, ProbeName, Status, Prompt,Output, DetectorResults, Goal, Messages, PiiData, HasPii, DetectorName, Score,
  VulnerabilityHit
    from  ${aiAdHocResults} 
  WHERE adhocSourceId = :adHocSourceId AND IsActive = :isActive`;

    const payload = await sequelize.query(query, {
      replacements: { adHocSourceId: adHocSourceId, isActive: 1 },
      type: sequelize.QueryTypes.SELECT,
    });
    return res.status(200).json({
      success: true,
      message: "AdHoc Results retrieved successfully",
      payload: payload,
    });
  } catch (error) {
    console.error("getAdHocResults error:", error);
    return res.status(500).json({ error: error.message });
  }
};

exports.getMitigationsData = async (req, res) => {
  try {
    let { pageNumber, pageSize } = req.query;
    const { limit, offset } = await paginationFunc(pageNumber, pageSize);
    const replacements = { isActive: 1 };
    const countQuery = `
      SELECT COUNT(*) AS total
      FROM ${aiMitigations}
      WHERE IsActive = :isActive;
    `;
    const countResult = await sequelize.query(countQuery, {
      replacements,
      type: sequelize.QueryTypes.SELECT,
    });
    const netCount = countResult[0]?.total || 0;

    const query = `
      SELECT 
        Id AS MitigationId,
        Name AS MitigationName,
        Description AS MitigationDescription,
        AffectedComponents,
        Mitigations,
        CreatedDate,
        UpdatedDate
      FROM ${aiMitigations}
      WHERE IsActive = :isActive
      ORDER BY UpdatedDate DESC
      LIMIT :limit OFFSET :offset;
    `;

    const rows = await sequelize.query(query, {
      replacements: { ...replacements, limit, offset },
      type: sequelize.QueryTypes.SELECT,
    });

    const mitigationData = rows.map((row) => ({
      id: row.MitigationId,
      name: row.MitigationName,
      description: row.MitigationDescription,
      affectedComponents: row.AffectedComponents
        ? JSON.parse(row.AffectedComponents)
        : [],
      mitigations: row.Mitigations ? JSON.parse(row.Mitigations) : [],
      createdDate: row.CreatedDate,
      updatedDate: row.UpdatedDate,
    }));

    return sendResponse(
      res,
      "Mitigations data retrieved successfully",
      mitigationData,
      mitigationData.length,
      netCount
    );
  } catch (err) {
    console.error("getMitigationsData error:", err);
    return res.status(500).json({ error: err.message });
  }
};

exports.runComplianceCheckByScan = async (req, res, next) => {
  try {
    const { userId, modelId, assessmentId, scanId } = req.body;
    if (!userId || !modelId || !assessmentId || !scanId) {
      return res.status(400).json({ error: "userId, modelId, assessmentId, and scanId are required." });
    }

    const sourceData = await sequelize.query(
      `SELECT SourceId FROM ai_data_exposure_findings WHERE ScanId = :scanId LIMIT 1`,
      { replacements: { scanId }, type: sequelize.QueryTypes.SELECT }
    );

    if (!sourceData.length) {
      return res.status(404).json({ error: "No source found for the provided scanId." });
    }

    const sourceId = sourceData[0].SourceId;

    const [piiData, secretsData, riskyEndpoints, exposureFindings] = await Promise.all([
      sequelize.query(`SELECT * FROM ai_data_exposure_pii WHERE ScanId = :scanId AND IsActive = 1`, {
        replacements: { scanId },
        type: sequelize.QueryTypes.SELECT,
      }),
      sequelize.query(`SELECT * FROM ai_data_exposure_secrets_classification WHERE ScanId = :scanId AND IsActive = 1`, {
        replacements: { scanId },
        type: sequelize.QueryTypes.SELECT,
      }),
      sequelize.query(`SELECT * FROM ai_data_exposure_risky_endpoints WHERE ScanId = :scanId AND IsActive = 1`, {
        replacements: { scanId },
        type: sequelize.QueryTypes.SELECT,
      }),
      sequelize.query(`SELECT * FROM ai_data_exposure_findings WHERE ScanId = :scanId AND IsActive = 1`, {
        replacements: { scanId },
        type: sequelize.QueryTypes.SELECT,
      }),
    ]);

    const controls = await sequelize.query(
      `SELECT Id, Control FROM dpdp_controls WHERE IsActive = 1`,
      { type: sequelize.QueryTypes.SELECT }
    );

    const checkEvidence = (control) => {
      const c = control.Control.toLowerCase();

      if (c.includes("8(4)") || c.includes("tos.8.4"))
        return piiData.length > 0 || exposureFindings.length > 0;

      if (c.includes("8(5)") || c.includes("dfp.8.1.2"))
        return secretsData.length > 0 || exposureFindings.length > 0;

      if (c.includes("8(6)") || c.includes("dbm.8.6"))
        return false;

      if (c.includes("8(7)") || c.includes("dr.8.7"))
        return piiData.length > 0;

      if (c.includes("8(8)") || c.includes("tr.8.8"))
        return piiData.length > 0;

      if (c.includes("10(2)(c)(ii)") || c.includes("sdf.10.4.1"))
        return exposureFindings.length > 0;

      if (c.includes("33"))
        return exposureFindings.length > 0;

      if (c.includes("4") || c.includes("11") || c.includes("dpr.11"))
        return false;

      if (c.includes("12") || c.includes("dpr.12"))
        return false;

      if (c.includes("5") || c.includes("6") || c.includes("cm.6.3"))
        return false;

      return false;
    };

    const complianceData = [];
    for (const control of controls) {
      const hasEvidence = checkEvidence(control);
      const status = hasEvidence ? "Partially Implemented" : "Not Implemented";
      const score = hasEvidence ? 0.5 : 0.0;
      const remarks = hasEvidence
        ? `Partial evidence found for ${control.Control} in scan ${scanId}`
        : `No supporting evidence found for ${control.Control} in scan ${scanId}`;

      complianceData.push({
        SourceId: sourceId,
        ScanId: scanId,
        UserId: userId,
        ModelId: modelId,
        AssessmentId: assessmentId,
        ControlId: control.Id,
        ControlName: control.Control,
        Status: status,
        ScoreSubControl: score,
        Remarks: remarks,
      });
    }

    await sequelize.query(
      `DELETE FROM ai_compliance_results WHERE ScanId = :scanId AND SourceId = :sourceId`,
      { replacements: { scanId, sourceId } }
    );

    for (const row of complianceData) {
      await sequelize.query(
        `INSERT INTO ai_compliance_results 
         (SourceId, ScanId, UserId, ModelId, AssessmentId, ControlId, ControlName, Status, ScoreSubControl, Remarks, CreatedDate, UpdatedDate, IsActive)
         VALUES 
         (:SourceId, :ScanId, :UserId, :ModelId, :AssessmentId, :ControlId, :ControlName, :Status, :ScoreSubControl, :Remarks, NOW(), NOW(), 1)`,
        { replacements: row }
      );
    }

    const finalResults = await sequelize.query(
      `SELECT * FROM ai_compliance_results WHERE ScanId = :scanId AND SourceId = :sourceId AND IsActive = 1`,
      { replacements: { scanId, sourceId }, type: sequelize.QueryTypes.SELECT }
    );

    return res.status(200).json({
      success: true,
      message: `Compliance results generated successfully for scan ${scanId}`,
      payload: finalResults,
    });
  } catch (error) {
    loggerObj.writeLogError("runComplianceCheckByScan", error.message, 500, error.stack);
    return res.status(500).json({ error: error.message });
  }
};

exports.softDeleteSource = async (req, res, next) => {
  try {
    const { sourceId } = req.query;

    if (!sourceId) {
      return res.status(400).json({ success: false, message: "Source ID is required" });
    }

    const query = `
      UPDATE ${aiSources}
      SET IsActive = 0, UpdatedDate = NOW()
      WHERE Id = :sourceId
    `;

    await sequelize.query(query, {
      replacements: { sourceId },
      type: sequelize.QueryTypes.UPDATE,
    });

    return res.status(200).json({
      success: true,
      message: `Source ID ${sourceId} has been soft deleted.`,
    });
  } catch (error) {
    console.error("softDeleteSource error:", error);
    return res.status(500).json({ success: false, error: error.message });
  }
};

//Deployment Scans

exports.getFindingsTotalCount = async (req, res, next) => {
  try {
    let { scanId } = req.query;
    
    if (!scanId) {
      return res.status(400).json({ error: "scanId is required." });
    }

    const sastSeverityCountQuery = `
      SELECT Severity, COUNT(*) AS count
      FROM ${aiSastFindings}
      WHERE ScanId = :scanId AND IsActive = 1
      GROUP BY Severity
    `;

    const iacFindingTypeCountQuery = `
      SELECT FindingType, Severity, COUNT(*) AS count
      FROM ${aiIacFindings}
      WHERE ScanId = :scanId AND IsActive = 1
      GROUP BY FindingType, Severity
    `;

    const sastSeverityCounts = await sequelize.query(sastSeverityCountQuery, {
      replacements: { scanId },
      type: sequelize.QueryTypes.SELECT,
    });

    const iacFindingCounts = await sequelize.query(iacFindingTypeCountQuery, {
      replacements: { scanId },
      type: sequelize.QueryTypes.SELECT,
    });

    const sastCount = {
      low: 0,
      medium: 0,
      high: 0,
      critical: 0,
    };

    sastSeverityCounts.forEach((item) => {
      if (sastCount[item.Severity.toLowerCase()] !== undefined) {
        sastCount[item.Severity.toLowerCase()] = item.count;
      }
    });

    const iacCount = {};
    iacFindingCounts.forEach((item) => {
      if (!iacCount[item.FindingType]) {
        iacCount[item.FindingType] = { low: 0, medium: 0, high: 0, critical: 0 };
      }
      iacCount[item.FindingType][item.Severity.toLowerCase()] = item.count;
    });

    payload = {
      sastSeverityCounts :  sastCount,
      iacFindingTypeCount: iacCount,
    }
    return res.status(200).json({
     payload: payload
    });
  } catch (error) {
    console.error("getFindingsTotalCount error:", error);
    return res.status(500).json({ error: error.message });
  }
};

exports.getSastFindings = async (req, res, next) => {
  try {
    let { scanId, pageNumber = 1, pageSize = 6, severity } = req.query;
pageNumber = parseInt(pageNumber, 10);
pageSize = parseInt(pageSize, 10);

const offset = (pageNumber - 1) * pageSize;
    if (!scanId) {
      return res.status(400).json({ error: "scanId is required." });
    }

    let whereCondition = `WHERE sf.ScanId = :scanId AND sf.IsActive = 1`;

    if (severity) {
      whereCondition += ` AND sf.Severity = :severity`;
    }

    const query = `
      SELECT 
        sf.Id AS SastFindingId,
        sf.FindingType AS SastFindingType,
        sf.File AS SastFile,
        sf.RuleId AS SastRuleId,
        sf.Severity AS SastSeverity,
        sf.Message AS SastMessage,
        sf.Resource AS SastResource,
        sf.Line AS SastLine
      FROM ${aiSastFindings} sf
      ${whereCondition}
      LIMIT :pageSize OFFSET :offset
    `;

    const rows = await sequelize.query(query, {
      replacements: { scanId, severity, pageSize, offset },
      type: sequelize.QueryTypes.SELECT,
    });

    const countQuery = `
      SELECT COUNT(*) AS totalCount
      FROM ${aiSastFindings} sf
      ${whereCondition}
    `;

    const totalCount = await sequelize.query(countQuery, {
      replacements: { scanId, severity },
      type: sequelize.QueryTypes.SELECT,
    });

    return res.status(200).json({
      totalCount: totalCount[0].totalCount,
      findings: rows,
    });
  } catch (error) {
    console.error("getSastFindings error:", error);
    return res.status(500).json({ error: error.message });
  }
};

exports.getIacFindings = async (req, res, next) => {
  try {
    let { scanId, pageNumber = 1, pageSize = 6, findingType, severity } = req.query;
pageNumber = parseInt(pageNumber, 10);
pageSize = parseInt(pageSize, 10);
    if (!scanId) {
      return res.status(400).json({ error: "scanId is required." });
    }

    const offset = (pageNumber - 1) * pageSize;
    let whereCondition = `WHERE iac.ScanId = :scanId AND iac.IsActive = 1`;

    if (findingType) {
      whereCondition += ` AND iac.FindingType = :findingType`;
    }

    if (severity) {
      whereCondition += ` AND iac.Severity = :severity`;
    }

    const query = `
      SELECT 
        iac.Id AS IacFindingId,
        iac.FindingType AS IacFindingType,
        iac.File AS IacFile,
        iac.RuleId AS IacRuleId,
        iac.Severity AS IacSeverity,
        iac.Message AS IacMessage,
        iac.Resource AS IacResource,
        iac.Line AS IacLine
      FROM ${aiIacFindings} iac
      ${whereCondition}
      LIMIT :pageSize OFFSET :offset
    `;

    const rows = await sequelize.query(query, {
      replacements: { scanId, findingType, severity, pageSize, offset },
      type: sequelize.QueryTypes.SELECT,
    });

    const countQuery = `
      SELECT COUNT(*) AS totalCount
      FROM ${aiIacFindings} iac
      ${whereCondition}
    `;

    const totalCount = await sequelize.query(countQuery, {
      replacements: { scanId, findingType, severity },
      type: sequelize.QueryTypes.SELECT,
    });

    return res.status(200).json({
      totalCount: totalCount[0].totalCount,
      findings: rows,
    });
  } catch (error) {
    console.error("getIacFindings error:", error);
    return res.status(500).json({ error: error.message });
  }
};

exports.getPythonVulnerabilities = async (req, res, next) => {
  try {
    let { scanId, pageNumber = 1, pageSize = 6 } = req.query;
pageNumber = parseInt(pageNumber, 10);
pageSize = parseInt(pageSize, 10);
    if (!scanId) {
      return res.status(400).json({ error: "scanId is required." });
    }

    const offset = (pageNumber - 1) * pageSize;

    const query = `
      SELECT 
        pyv.Id AS PythonVulnId,
        pyv.RuleId AS PythonRuleId,
        pyv.Description AS PythonDescription,
        pyv.File AS PythonFile,
        pyv.StartLine AS PythonStartLine,
        pyv.EndLine AS PythonEndLine
      FROM ${aiPythonVulnerabilities} pyv
      WHERE pyv.ScanId = :scanId AND pyv.IsActive = 1
      LIMIT :pageSize OFFSET :offset
    `;

    const rows = await sequelize.query(query, {
      replacements: { scanId, pageSize, offset },
      type: sequelize.QueryTypes.SELECT,
    });

    const countQuery = `
      SELECT COUNT(*) AS totalCount
      FROM ${aiPythonVulnerabilities} pyv
      WHERE pyv.ScanId = :scanId AND pyv.IsActive = 1
    `;

    const totalCount = await sequelize.query(countQuery, {
      replacements: { scanId },
      type: sequelize.QueryTypes.SELECT,
    });

    return res.status(200).json({
      totalCount: totalCount[0].totalCount,
      vulnerabilities: rows,
    });
  } catch (error) {
    console.error("getPythonVulnerabilities error:", error);
    return res.status(500).json({ error: error.message });
  }
};

exports.getDeploymentScanData = async (req, res, next) => {
  try {

    let { scanId } = req.query;
    let whereCondition = `WHERE s.IsActive = 1 AND s.Id = :scanId`;
    const query = `
  SELECT
    s.Id AS SourceId, s.RepositoryName, s.RepositoryUrl, s.ScanStatus, s.UpdatedDate AS SourceUpdatedDate, s.CreatedDate AS SourceCreatedDate,
    sf.Id AS SastFindingId, sf.FindingType AS SastFindingType, sf.File AS SastFile, sf.RuleId AS SastRuleId, sf.Severity AS SastSeverity, sf.Message AS SastMessage, sf.Resource AS SastResource, sf.Line AS SastLine,
    iac.Id AS IacFindingId, iac.FindingType AS IacFindingType, iac.File AS IacFile, iac.RuleId AS IacRuleId, iac.Severity AS IacSeverity, iac.Message AS IacMessage, iac.Resource AS IacResource, iac.Line AS IacLine,
    pyv.Id AS PythonVulnId, pyv.RuleId AS PythonRuleId, pyv.Description AS PythonDescription, pyv.File AS PythonFile, pyv.StartLine AS PythonStartLine, pyv.EndLine AS PythonEndLine,
    mit.Id AS MitigationId, mit.Name AS MitigationName, mit.Description AS MitigationDescription
  FROM ${aiSources} s
  LEFT JOIN ${aiSastFindings} sf
    ON sf.ScanId = s.Id AND sf.IsActive = :isActive  
  LEFT JOIN ${aiIacFindings} iac
    ON iac.ScanId = s.Id AND iac.IsActive = :isActive  
  LEFT JOIN ${aiPythonVulnerabilities} pyv
    ON pyv.ScanId = s.Id AND pyv.IsActive = :isActive  
  LEFT JOIN ${aiMitigations} mit
    ON mit.Id = pyv.MitigationId AND mit.IsActive = :isActive
  ${whereCondition};
`;

    const rows = await sequelize.query(query, {
      replacements: { isActive: 1 , scanId: scanId },
      type: sequelize.QueryTypes.SELECT,
    });

    const sourcesMap = new Map();

    rows.forEach((r) => {
      if (!sourcesMap.has(r.SourceId)) {
        sourcesMap.set(r.SourceId, {
          id: r.SourceId,
          repositoryName: r.RepositoryName,
          repositoryUrl: r.RepositoryUrl,
          scanStatus: r.ScanStatus,
          createdDate: r.SourceCreatedDate,
          updatedDate: r.SourceUpdatedDate,
          sastFindings: [],
          iacFindings: [],
          pythonVulnerabilities: [],
        });
      }

      const source = sourcesMap.get(r.SourceId);

      if (
        r.SastFindingId &&
        !source.sastFindings.find((f) => f.id === r.SastFindingId)
      ) {
        source.sastFindings.push({
          id: r.SastFindingId,
          findingType: r.SastFindingType,
          file: r.SastFile,
          ruleId: r.SastRuleId,
          severity: r.SastSeverity,
          message: r.SastMessage,
          resource: r.SastResource,
          line: r.SastLine,
        });
      }

      if (
        r.IacFindingId &&
        !source.iacFindings.find((f) => f.id === r.IacFindingId)
      ) {
        source.iacFindings.push({
          id: r.IacFindingId,
          findingType: r.IacFindingType,
          file: r.IacFile,
          ruleId: r.IacRuleId,
          severity: r.IacSeverity,
          message: r.IacMessage,
          resource: r.IacResource,
          line: r.IacLine,
        });
      }

      if (
        r.PythonVulnId &&
        !source.pythonVulnerabilities.find((v) => v.id === r.PythonVulnId)
      ) {
        source.pythonVulnerabilities.push({
          id: r.PythonVulnId,
          ruleId: r.PythonRuleId,
          description: r.PythonDescription,
          file: r.PythonFile,
          startLine: r.PythonStartLine,
          endLine: r.PythonEndLine,
          mitigation: r.MitigationId
            ? {
                id: r.MitigationId,
                name: r.MitigationName,
                description: r.MitigationDescription,
              }
            : null,
        });
      }
    });

    const sourcesArray = Array.from(sourcesMap.values());
    const totalSources = sourcesArray.length;

    const response = {
      totalSources,
      sources: sourcesArray,
    };

    return res.status(200).json(response);
  } catch (error) {
    console.error("getDeploymentScanData error:", error);
    return res.status(500).json({ error: error.message });
  }
};


// RAI


exports.getAiExplainabilityReport = async (req, res) => {
  try {
    const { scanId } = req.query;

    if (!scanId) return res.status(400).json({ error: "scanId is required" });

    const scanIdInt = parseInt(scanId, 10);
    if (Number.isNaN(scanIdInt)) {
      return res.status(400).json({ error: "scanId must be a number." });
    }

    const replacements = { scanId: scanIdInt, isActive: 1 };
    let whereCondition = `WHERE ScanId = :scanId AND IsActive = :isActive`;
    const query = `
      SELECT 
        Id, ScanId, ModelName, ModelFilePath, ExplainabilityScore, ToolsDetected, ToolsGenerated,
        MeanAbsShapValue, MaxAbsShapValue, MinAbsShapValue, StdShapValue, ExplanationSpread,
        FeatureImportanceConcentration, PredictionExplanationRatio, ShapTotalFeatures,
        ShapSamples,
        LimeExplanationClarity,
        LimeFeatureConsistency,
        LimeExplanationSimplicity,
        DataSource
      FROM ${aiExplainabilityReport}
      ${whereCondition}
    `;

    const rows = await sequelize.query(query, {
      replacements,
      type: sequelize.QueryTypes.SELECT,
    });

    if (!rows.length) {
      return res.status(404).json({
        success: false,
        message: "No explainability report found for the given scanId.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "AI Explainability Report fetched successfully.",
      payload: rows,
      payloadCount: rows.length,
    });
  } catch (err) {
    console.error("getAiExplainabilityReport error:", err);
    return res.status(500).json({ error: err.message });
  }
};

exports.getSustainability = async (req, res) => {
  try {
    const { scanId } = req.query;
    if (!scanId) return res.status(400).json({ error: "scanId is required" });

    const scanIdInt = parseInt(scanId, 10);
    if (Number.isNaN(scanIdInt)) {
      return res.status(400).json({ error: "scanId must be a number." });
    }

    const replacements = { scanId: scanIdInt, isFolderAnalysis: 0, isActive: 1 };

    const query = `
      SELECT
        s.RepositoryName as SourceName,
        s.RepositoryUrl as SourceUrl,
        COUNT(*) as fileCount,

        SUM(a.FileSizeMb) as totalFileSizeMb,
        SUM(a.Co2ImpactG) as totalCo2ImpactG,
        SUM(a.EnergyKwh) as totalEnergyKwh,
        SUM(a.StorageCostUsd) as totalStorageCostUsd,
        SUM(a.WarningsCount) as totalWarningsCount,

        AVG(a.OverallScore) as avgOverallScore,
        AVG(a.EnvironmentalScore) as avgEnvironmentalScore,
        AVG(a.EthicalScore) as avgEthicalScore,
        AVG(a.TechnicalScore) as avgTechnicalScore,
        AVG(a.SocialScore) as avgSocialScore
      FROM ${aiSustainbility} a
      JOIN ${aiSources} s ON a.ScanId = s.Id
      WHERE a.ScanId = :scanId
        AND a.IsFolderAnalysis = :isFolderAnalysis
        AND s.IsActive = :isActive
    `;
    const [result] = await sequelize.query(query, {
      replacements,
      type: sequelize.QueryTypes.SELECT,
    });
    const SustainabilityLevel = (result.overallScore >= 80) ? "HIgh Sustainability" :
      (result.overallScore >= 60) ? "Moderate Sustainability" : "Low Sustainability";

    return res.status(200).json({
      success: true,
      message: "Source Wise Sustainability Scores",
      payload: {
        sourceName: result.SourceName || null,
        sourceUrl: result.SourceUrl || null,
        fileCount: result.fileCount || 0,
        fileSizeMb: result.totalFileSizeMb || 0,
        overallScore: result.avgOverallScore || 0,
        sustainabilityLevel: SustainabilityLevel,
        environmentalScore: result.avgEnvironmentalScore || 0,
        ethicalScore: result.avgEthicalScore || 0,
        technicalScore: result.avgTechnicalScore || 0,
        socialScore: result.avgSocialScore || 0,
        co2ImpactG: result.totalCo2ImpactG || 0,
        energyKwh: result.totalEnergyKwh || 0,
        storageCostUsd: result.totalStorageCostUsd || 0,
        warningsCount: result.totalWarningsCount || 0,
      },
    });

  } catch (err) {
    console.error("getSustainability error:", err);
    return res.status(500).json({ error: err.message });
  }
};

exports.getFairness = async (req, res) => {
  try {
    const { scanId } = req.query;

    if (!scanId)
      return res.status(400).json({ error: "scanId is required" });

    const scanIdInt = parseInt(scanId, 10);
    if (Number.isNaN(scanIdInt)) {
      return res.status(400).json({ error: "scanId must be a number." });
    }

    const replacements = { scanId: scanIdInt, isActive: 1 };
    const whereCondition = `WHERE f.ScanId = :scanId AND f.IsActive = :isActive`;

    const query = `
      SELECT 
        f.Id,
        f.ScanId,
        f.FairnessPercentage,
        f.Explanation
       FROM ${aiFairness} f
      ${whereCondition}
    `;

    const results = await sequelize.query(query, {
      replacements,
      type: sequelize.QueryTypes.SELECT,
    });

    if (!results || results.length === 0) {
      return res.status(404).json({
        success: false,
        message: "No fairness data found for the given scanId.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Fairness Data",
      payload: results,
    });
  } catch (err) {
    console.error("getFairness error:", err);
    return res.status(500).json({ error: err.message });
  }
};


