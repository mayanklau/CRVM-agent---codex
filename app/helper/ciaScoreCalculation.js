exports.score_cal = (confidentiality, integrity, availabilty) => {
    let cia_score_calculation = {
         "Low": {
            "Low": {
                "Low": 0,
                "Medium": 11,
                "High": 22,
                "Critical": 33
            },
            "Medium": {
                "Low": 11,
                "Medium": 22,
                "High": 33,
                "Critical": 44
            },
            "High": {
                "Low": 22,
                "Medium": 33,
                "High": 44,
                "Critical": 55
            },
            "Critical": {
                "Low": 33,
                "Medium": 44,
                "High": 55,
                "Critical": 66
            }
        },
        "Medium": {
            "Low": {
                "Low": 11,
                "Medium": 22,
                "High": 33,
                "Critical": 44
            },
            "Medium": {
                "Low": 22,
                "Medium": 33,
                "High": 44,
                "Critical": 55
            },
            "High": {
                "Low": 33,
                "Medium": 44,
                "High": 55,
                "Critical": 66
            },
            "Critical": {
                "Low": 44,
                "Medium": 55,
                "High": 66,
                "Critical": 77
            }
        },
        "High": {
            "Low": {
                "Low": 22,
                "Medium": 33,
                "High": 44,
                "Critical": 55
            },
            "Medium": {
                "Low": 33,
                "Medium": 44,
                "High": 55,
                "Critical": 66
            },
            "High": {
                "Low": 44,
                "Medium": 55,
                "High": 66,
                "Critical": 77
            },
            "Critical": {
                "Low": 55,
                "Medium": 66,
                "High": 77,
                "Critical": 88
            }
        },
        "Critical": {
            "Low": {
                "Low": 33,
                "Medium": 44,
                "High": 55,
                "Critical": 66
            },
            "Medium": {
                "Low": 44,
                "Medium": 55,
                "High": 66,
                "Critical": 77
            },
            "High": {
                "Low": 55,
                "Medium": 66,
                "High": 77,
                "Critical": 88
            },
            "Critical": {
                "Low": 66,
                "Medium": 77,
                "High": 88,
                "Critical": 99
            }
        }
    }

    let score = cia_score_calculation[confidentiality][integrity][availabilty];
    return score;
}

//let result = this.score_cal("Low", "High", "High");
//console.log("result is", result);



exports.roundOffValue = (val) => {
    if (val <= 11) {
        return 11;
    } else if (val > 11 && val <= 16) {
        return 11;
    } else if (val > 16 && val <= 27) {
        return 22;
    } else if (val > 27 && val <= 38) {
        return 33;
    } else if (val > 38 && val <= 49) {
        return 44;
    } else if (val > 49 && val <= 60) {
        return 55;
    } else if (val > 60 && val <= 71) {
        return 66;
    } else if (val > 71 && val <= 82) {
        return 77;
    } else if (val > 82 && val <= 93) {
        return 88;
    } else {
        return 99;
    }
}
