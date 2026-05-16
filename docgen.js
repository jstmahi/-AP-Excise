/* ═══════════════════════════════════════════════
   AP Excise Case Generator  –  docgen.js
   Full DOCX Document Generation (using docxtemplater)
════════════════════════════════════════════════ */

async function generateDocx(d) {
  let arrayBuffer;
  if (d.templateFileObj) {
    arrayBuffer = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = e => resolve(e.target.result);
      reader.onerror = () => reject(new Error("Failed to read the uploaded template file."));
      reader.readAsArrayBuffer(d.templateFileObj);
    });
  } else {
    try {
      const resp = await fetch('EXCISE_template.docx');
      if (!resp.ok) throw new Error("Network error");
      arrayBuffer = await resp.arrayBuffer();
    } catch (err) {
      throw new Error("Please upload the DOCX Template File in the 'Case Setup' tab.");
    }
  }

  function fmt(dateStr) {
    if (!dateStr) return '________';
    const [y, m, dd] = dateStr.split('-');
    return `${dd}.${m}.${y}`;
  }

  function fmtTime(timeStr) {
    if (!timeStr) return '________';
    let [h, m] = timeStr.split(':');
    let hr = parseInt(h, 10);
    const ampm = hr >= 12 ? 'PM' : 'AM';
    hr = hr % 12 || 12;
    return `${hr.toString().padStart(2, '0')}.${m} ${ampm}`;
  }

  function szLine(s) {
    let t = s.desc || 'Seized articles';
    if (s.qty) t += ` (Qty: ${s.qty})`;
    if (s.mrp) t += `, MRP Rs.${s.mrp}/- each`;
    if (s.total) t += `, Total Rs.${s.total}/-`;
    return t;
  }

  const staffDetails = d.staff || 'None';
  const seizureDetails = d.seizures.map(szLine).join('\n');
  const ioDetails = `${d.ioName}, ${d.ioDesig}, ${d.ps}`;

  const templateData = {
    ps_name: d.ps,
    crime_no: d.firNo,
    year: d.year,
    date_occurrence: fmt(d.occDate),
    date_report: fmt(d.infoDate),
    place_of_occurrence: d.placeAddress,
    io_details: ioDetails,
    accused_details: d.accused || '________',
    supporting_staff: staffDetails || 'None',
    seizure_details: seizureDetails || 'Nil',
    date_rel_forwarded: fmt(d.relSentDate),
    date_rel_receipt: fmt(d.relRecvDate),
    date_confiscation_submitted: fmt(d.confPropDate),
    date_confiscation_receipt: fmt(d.confRecvDate),
    date_charge_sheet: fmt(d.chargeSheetDate),

    // NEW FIELDS (Timings, Details, Letters)
    time_occurrence: fmtTime(d.occTime),
    time_report: fmtTime(d.infoTime),
    time_leave_ps: "11.00 AM", 
    time_arrest: "03.00 PM",
    time_notice: "10.00 AM",
    date_dispatch_magistrate: fmt(d.occDate),
    date_rel_report: fmt(d.relRecvDate),
    date_notice_appear: fmt(d.occDate),
    date_conf_proposal: fmt(d.confPropDate),
    date_conf_order: fmt(d.confRecvDate),
    seizure_sample: d.seizures && d.seizures.length > 0 ? d.seizures[0].desc : '________',
    seizure_brand: "Indian Liquor",
    sample_no: "1/2025",
    rc_no: "B/163/BDV-R/2025",
    ce_report_no: "1071/2025",
    dc_name: "M. Jaya Raju",
    vehicle_no: "AP9PB417",
    pc_writer: 'PC',
    hc_carrier: 'HC',
    ref_cr_1: "138/2025",
    ref_cr_2: "161/2025",
    ref_cr_3: "164/2025"
  };

  return new Promise((resolve, reject) => {
    try {
      const zip = new PizZip(arrayBuffer);
      const doc = new window.docxtemplater(zip, {
        paragraphLoop: true,
        linebreaks: true,
      });

      doc.render(templateData);

      const out = doc.getZip().generate({
        type: "blob",
        mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      });

      saveAs(out, `Generated_CaseFile_${d.ps.replace(/\s/g, '_')}_CR${d.firNo}_${d.year}.docx`);
      resolve();
    } catch (error) {
      // Detailed error for docxtemplater
      function replaceErrors(key, value) {
        if (value instanceof Error) {
          return Object.getOwnPropertyNames(value).reduce(function (err, key) {
            err[key] = value[key];
            return err;
          }, {});
        }
        return value;
      }
      console.error(JSON.stringify({ error: error }, replaceErrors));

      if (error.properties && error.properties.errors instanceof Array) {
        const errorMessages = error.properties.errors
          .map(function (error) { return error.properties.explanation; })
          .join("\n");
        console.error("errorMessages", errorMessages);
        reject(new Error(errorMessages));
      } else {
        reject(error);
      }
    }
  });
}
