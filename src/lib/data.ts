import Papa from "papaparse";

export function generateMockFlowpopData() {
  const mockData: any[] = [];
  const gus = ["수원시 장안구", "수원시 영통구", "수원시 권선구", "수원시 팔달구"];
  const guDongs: Record<string, string[]> = {
    "수원시 장안구": ["파장동", "율천동", "정자1동", "정자2동", "영화동", "송죽동", "조원1동", "연무동"],
    "수원시 영통구": ["영통1동", "영통2동", "영통3동", "망포1동", "망포2동", "매탄1동", "매탄3동", "광교1동", "광교2동"],
    "수원시 권선구": ["세류1동", "세류2동", "평동", "서둔동", "구운동", "금곡동", "호매실동", "권선1동", "입북동"],
    "수원시 팔달구": ["행궁동", "매산동", "고등동", "화서1동", "화서2동", "지동", "우만1동", "우만2동", "인계동"],
  };

  const dates = ["20260301", "20260315", "20260331"];

  for (const date of dates) {
    for (const gu of gus) {
      for (const dong of guDongs[gu]) {
        for (let hour = 0; hour < 24; hour++) {
          for (const forn of ["N", "F"]) {
            let baseMultiplier = 1.0;
            if (dong === "광교1동" || dong === "인계동" || dong === "영통3동" || dong === "매산동") {
              baseMultiplier = 2.5;
            }

            let hourFactor = 1.0;
            if (hour >= 8 && hour <= 9) hourFactor = 2.2;
            if (hour >= 18 && hour <= 20) hourFactor = 2.5;
            if (hour >= 1 && hour <= 5) hourFactor = 0.3;

            let fornFactor = forn === "F" ? 0.08 : 0.92;

            const row: any = {
              ADMI_CD: Math.floor(41110000 + Math.random() * 90000),
              CTY_NM: gu,
              ADMI_NM: dong,
              TIME_CD: hour,
              FORN_GB: forn,
              ETL_YMD: date,
            };

            const ages = ["10", "15", "20", "25", "30", "35", "40", "45", "50", "55", "60", "65", "70"];
            ages.forEach((age) => {
              let ageWeight = 1.0;
              const ageNum = parseInt(age);
              if (ageNum >= 25 && ageNum <= 45) ageWeight = 2.0;
              if (ageNum >= 65) ageWeight = 0.7;

              const mCount = Math.round(
                baseMultiplier * hourFactor * fornFactor * ageWeight * (20 + Math.random() * 30)
              );
              const fCount = Math.round(
                baseMultiplier * hourFactor * fornFactor * ageWeight * (18 + Math.random() * 28)
              );

              row[`M_${age}_CNT`] = mCount;
              row[`F_${age}_CNT`] = fCount;
            });

            mockData.push(row);
          }
        }
      }
    }
  }
  return mockData;
}

export function parseCSV(file: File): Promise<any[]> {
  return new Promise((resolve, reject) => {
    Papa.parse(file, {
      header: true,
      dynamicTyping: true,
      skipEmptyLines: true,
      complete: (results) => {
        resolve(results.data);
      },
      error: (error) => {
        reject(error);
      },
    });
  });
}
