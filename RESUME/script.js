// Career Objective Templates
const objectiveTemplates = {
    // General
    obj1: "To make contribution in the organization with best of my ability and also to develop new skills during the interaction to achieve new heights.",
    obj2: "To secure a challenging position in a reputed organization where I can utilize my skills and experience to contribute to organizational growth while enhancing my professional development.",
    
    // IT & Technology
    obj3: "To secure a challenging position as a Web Developer where I can effectively contribute my skills in web design, development, and maintenance. Seeking opportunities to build innovative web solutions and enhance user experience while continuously learning new technologies.",
    obj4: "To obtain a position as a Software Engineer where I can utilize my programming skills and contribute to the development of high-quality software solutions. Eager to work in a challenging environment that encourages continuous learning and professional growth.",
    obj5: "To work as an IT Support professional where I can apply my technical knowledge to solve computer and network issues, provide excellent customer service, and ensure smooth IT operations in the organization.",
    
    // Business & Marketing
    obj6: "To leverage my business acumen and analytical skills in a dynamic organization that values innovation and excellence. Seeking to contribute to organizational growth while developing my professional capabilities in a collaborative environment.",
    obj7: "To pursue a career in marketing where I can apply my creative thinking and strategic planning skills to drive brand awareness and customer engagement. Committed to delivering results-oriented marketing campaigns and contributing to business success.",
    obj8: "To obtain a challenging position as a Sales Executive where I can utilize my communication and negotiation skills to achieve sales targets, build strong client relationships, and contribute to revenue growth.",
    
    // Skilled Trades - Electrician
    obj9: "To obtain a position as an Electrician where I can utilize my technical skills in electrical installation, maintenance, and repair work. Committed to ensuring safety standards and delivering quality electrical services while continuously updating my knowledge of electrical systems.",
    
    // Skilled Trades - Plumber
    obj10: "To secure a position as a Plumber where I can apply my expertise in plumbing installation, maintenance, and repair services. Dedicated to providing efficient solutions to plumbing problems while maintaining high standards of workmanship and customer satisfaction.",
    
    // Skilled Trades - Welder
    obj11: "To work as a skilled Welder where I can utilize my welding expertise in various welding techniques and metal fabrication. Committed to delivering high-quality welding work while adhering to safety protocols and industry standards.",
    
    // Skilled Trades - Carpenter
    obj12: "To obtain a position as a Carpenter where I can apply my woodworking skills in construction, furniture making, and repair work. Dedicated to delivering precise craftsmanship and quality workmanship in all carpentry projects.",
    
    // Skilled Trades - Mechanic
    obj13: "To secure a position as a Mechanic where I can utilize my technical skills in vehicle maintenance, repair, and diagnostics. Committed to providing reliable mechanical services and ensuring optimal performance of vehicles and machinery.",
    
    // Skilled Trades - Technician
    obj14: "To work as a Technician where I can apply my technical knowledge and hands-on skills in installation, maintenance, and troubleshooting. Seeking to contribute to operational efficiency while continuously enhancing my technical expertise.",
    
    // Service Industry - Driver
    obj15: "To obtain a position as a Driver where I can utilize my safe driving skills and knowledge of routes to provide reliable transportation services. Committed to maintaining vehicle safety, punctuality, and excellent customer service.",
    
    // Service Industry - Security Guard
    obj16: "To work as a Security Guard where I can utilize my vigilance and security awareness to protect people and property. Dedicated to maintaining safety and security protocols while providing professional security services.",
    
    // Service Industry - Housekeeping
    obj17: "To secure a position in Housekeeping where I can apply my attention to detail and organizational skills to maintain cleanliness and hygiene standards. Committed to providing excellent housekeeping services and ensuring a pleasant environment.",
    
    // Service Industry - Cook/Chef
    obj18: "To obtain a position as a Cook/Chef where I can utilize my culinary skills and creativity to prepare delicious and hygienic food. Passionate about cooking and committed to maintaining kitchen hygiene and food safety standards.",
    
    // Service Industry - Waiter/Server
    obj19: "To work as a Waiter/Server where I can apply my customer service skills to provide excellent dining experiences. Dedicated to ensuring customer satisfaction through attentive service and professional hospitality.",
    
    // Construction & Labor - Construction Worker
    obj20: "To secure a position as a Construction Worker where I can contribute my physical strength and work ethic to various construction projects. Committed to following safety procedures and delivering quality work on construction sites.",
    
    // Construction & Labor - Mason
    obj21: "To obtain a position as a Mason where I can utilize my skills in bricklaying, concrete work, and construction. Dedicated to delivering quality masonry work while maintaining structural integrity and aesthetic appeal.",
    
    // Construction & Labor - Painter
    obj22: "To work as a Painter where I can apply my painting skills and attention to detail in residential and commercial projects. Committed to delivering neat, professional painting work and ensuring customer satisfaction.",
    
    // Construction & Labor - Helper/Assistant
    obj23: "To secure a position as a Helper/Assistant where I can contribute my willingness to learn and strong work ethic. Eager to support skilled workers and gain practical experience while contributing to project success.",
    
    // Healthcare - Nurse
    obj24: "To obtain a position as a Nurse where I can utilize my medical knowledge and compassionate care to serve patients. Committed to providing quality healthcare services and contributing to patient well-being and recovery.",
    
    // Healthcare - Healthcare Assistant
    obj25: "To work as a Healthcare Assistant where I can apply my caring nature and basic medical knowledge to support patient care. Dedicated to assisting healthcare professionals and ensuring comfort and safety of patients.",
    
    // Education - Teacher
    obj26: "To secure a position as a Teacher where I can utilize my knowledge and teaching skills to educate and inspire students. Committed to fostering a positive learning environment and contributing to students' academic and personal development.",
    
    // Education - Tutor
    obj27: "To obtain a position as a Tutor where I can help students achieve their academic goals through personalized instruction. Passionate about teaching and dedicated to making learning engaging and effective.",
    
    // Office & Admin - Office Assistant
    obj28: "To work as an Office Assistant where I can utilize my organizational and administrative skills to support office operations. Committed to maintaining efficiency, accuracy, and professionalism in all administrative tasks.",
    
    // Office & Admin - Data Entry Operator
    obj29: "To secure a position as a Data Entry Operator where I can apply my typing speed and accuracy in managing data. Dedicated to maintaining data quality and completing assignments within deadlines.",
    
    // Office & Admin - Receptionist
    obj30: "To obtain a position as a Receptionist where I can utilize my communication skills and professional demeanor to create a positive first impression. Committed to providing excellent customer service and efficient front desk management."
};

// Load Career Objective Template
function loadObjectiveTemplate() {
    const select = document.getElementById('objectiveTemplate');
    const textarea = document.getElementById('objective');
    const selectedValue = select.value;
    
    if (selectedValue && selectedValue !== 'custom') {
        textarea.value = objectiveTemplates[selectedValue];
    } else if (selectedValue === 'custom') {
        textarea.value = '';
        textarea.focus();
    }
}

// Add Qualification Field
function addQualification() {
    const container = document.getElementById('qualifications-container');
    const newItem = document.createElement('div');
    newItem.className = 'qualification-item';
    newItem.innerHTML = `
        <input type="text" placeholder="Qualification (e.g., 10th, 12th, B.Tech)" class="qual-name">
        <input type="text" placeholder="University/Board" class="qual-university">
        <input type="text" placeholder="Year" class="qual-year">
        <input type="text" placeholder="Percentage/CGPA" class="qual-percentage">
        <button type="button" class="btn-remove" onclick="removeElement(this)">Remove</button>
    `;
    container.appendChild(newItem);
}

// Add Skill Field
function addSkill() {
    const container = document.getElementById('skills-container');
    const newInput = document.createElement('input');
    newInput.type = 'text';
    newInput.className = 'skill-input';
    newInput.placeholder = 'Skill (e.g., HTML, CSS, JavaScript)';
    container.appendChild(newInput);
}

// Add Experience Field
function addExperience() {
    const container = document.getElementById('experience-container');
    const newItem = document.createElement('div');
    newItem.className = 'experience-item';
    newItem.innerHTML = `
        <input type="text" placeholder="Duration (e.g., 2 years)" class="exp-duration">
        <input type="text" placeholder="Company Name" class="exp-company">
        <button type="button" class="btn-remove" onclick="removeElement(this)">Remove</button>
    `;
    container.appendChild(newItem);
}

// Remove Element
function removeElement(button) {
    button.parentElement.remove();
}

// Update Preview
function updatePreview() {
    // Personal Information
    const fullName = document.getElementById('fullName').value || 'Your Name';
    const profession = document.getElementById('profession').value || 'Profession';
    const address1 = document.getElementById('address1').value;
    const address2 = document.getElementById('address2').value;
    const city = document.getElementById('city').value;
    const mobile = document.getElementById('mobile').value;
    const email = document.getElementById('email').value;

    document.getElementById('preview-name').textContent = fullName;
    document.getElementById('preview-profession').textContent = profession;
    
    let addressText = '';
    if (address1) addressText += address1 + '\n';
    if (address2) addressText += address2 + '\n';
    if (city) addressText += city;
    document.getElementById('preview-address').textContent = addressText;

    let contactText = '';
    if (mobile) contactText += 'Mob No.: ' + mobile + '\n';
    if (email) contactText += 'Email Id: ' + email;
    document.getElementById('preview-contact').textContent = contactText;

    // Career Objective
    const objective = document.getElementById('objective').value;
    const objectiveSection = document.getElementById('preview-objective-section');
    if (objective) {
        document.getElementById('preview-objective').textContent = objective;
        objectiveSection.style.display = 'block';
    } else {
        objectiveSection.style.display = 'none';
    }

    // Academic Qualifications
    const qualifications = document.querySelectorAll('.qualification-item');
    const qualTable = document.querySelector('#preview-qualifications tbody');
    qualTable.innerHTML = '';
    
    let hasQualifications = false;
    qualifications.forEach((item, index) => {
        const name = item.querySelector('.qual-name').value;
        const university = item.querySelector('.qual-university').value;
        const year = item.querySelector('.qual-year').value;
        const percentage = item.querySelector('.qual-percentage').value;

        if (name || university || year || percentage) {
            hasQualifications = true;
            const row = qualTable.insertRow();
            row.innerHTML = `
                <td>${index + 1}</td>
                <td>${name}</td>
                <td>${university}</td>
                <td>${year}</td>
                <td>${percentage}</td>
            `;
        }
    });

    document.getElementById('preview-qualification-section').style.display = 
        hasQualifications ? 'block' : 'none';

    // Skills
    const skills = document.querySelectorAll('.skill-input');
    const skillsList = document.getElementById('preview-skills');
    skillsList.innerHTML = '';
    
    let hasSkills = false;
    skills.forEach(input => {
        const skill = input.value.trim();
        if (skill) {
            hasSkills = true;
            const li = document.createElement('li');
            li.textContent = skill;
            skillsList.appendChild(li);
        }
    });

    document.getElementById('preview-skills-section').style.display = 
        hasSkills ? 'block' : 'none';

    // Work Experience
    const experiences = document.querySelectorAll('.experience-item');
    const expList = document.getElementById('preview-experience');
    expList.innerHTML = '';
    
    let hasExperience = false;
    experiences.forEach(item => {
        const duration = item.querySelector('.exp-duration').value;
        const company = item.querySelector('.exp-company').value;

        if (duration || company) {
            hasExperience = true;
            const li = document.createElement('li');
            li.textContent = `${duration} ${company}`.trim();
            expList.appendChild(li);
        }
    });

    document.getElementById('preview-experience-section').style.display = 
        hasExperience ? 'block' : 'none';

    // Personal Information Details
    const fatherName = document.getElementById('fatherName').value;
    const dob = document.getElementById('dob').value;
    const language = document.getElementById('language').value;
    const gender = document.getElementById('gender').value;
    const nationality = document.getElementById('nationality').value;
    const maritalStatus = document.getElementById('maritalStatus').value;

    const personalInfoGrid = document.getElementById('preview-personal-info');
    personalInfoGrid.innerHTML = '';

    const personalInfo = [
        { label: "Father's Name", value: fatherName },
        { label: "Date of Birth", value: dob },
        { label: "Language Known", value: language },
        { label: "Gender", value: gender },
        { label: "Nationality", value: nationality },
        { label: "Marital Status", value: maritalStatus }
    ];

    let hasPersonalInfo = false;
    personalInfo.forEach(info => {
        if (info.value) {
            hasPersonalInfo = true;
            const label = document.createElement('div');
            label.className = 'label';
            label.textContent = info.label;
            
            const colon = document.createElement('div');
            colon.className = 'colon';
            colon.textContent = ':';
            
            const value = document.createElement('div');
            value.className = 'value';
            value.textContent = info.value;
            
            personalInfoGrid.appendChild(label);
            personalInfoGrid.appendChild(colon);
            personalInfoGrid.appendChild(value);
        }
    });

    document.getElementById('preview-personal-info-section').style.display = 
        hasPersonalInfo ? 'block' : 'none';

    // Declaration
    const declaration = document.getElementById('declaration').value;
    const place = document.getElementById('place').value;
    const declarationSection = document.getElementById('preview-declaration-section');

    if (declaration || place) {
        document.getElementById('preview-declaration-text').textContent = declaration;
        document.getElementById('preview-place').textContent = place;
        document.getElementById('preview-signature').textContent = fullName;
        declarationSection.style.display = 'block';
    } else {
        declarationSection.style.display = 'none';
    }

    // Scroll to preview on mobile
    if (window.innerWidth <= 1200) {
        document.getElementById('resume-preview').scrollIntoView({ behavior: 'smooth' });
    }
}

// Clear Form
function clearForm() {
    if (confirm('Are you sure you want to clear all fields?')) {
        // Clear all input fields
        document.querySelectorAll('input, textarea, select').forEach(field => {
            field.value = '';
        });

        // Reset qualification container
        const qualContainer = document.getElementById('qualifications-container');
        qualContainer.innerHTML = `
            <div class="qualification-item">
                <input type="text" placeholder="Qualification (e.g., 10th, 12th, B.Tech)" class="qual-name">
                <input type="text" placeholder="University/Board" class="qual-university">
                <input type="text" placeholder="Year" class="qual-year">
                <input type="text" placeholder="Percentage/CGPA" class="qual-percentage">
            </div>
        `;

        // Reset skills container
        const skillsContainer = document.getElementById('skills-container');
        skillsContainer.innerHTML = `
            <input type="text" placeholder="Skill (e.g., HTML, CSS, JavaScript)" class="skill-input">
        `;

        // Reset experience container
        const expContainer = document.getElementById('experience-container');
        expContainer.innerHTML = `
            <div class="experience-item">
                <input type="text" placeholder="Duration (e.g., 2 years)" class="exp-duration">
                <input type="text" placeholder="Company Name" class="exp-company">
            </div>
        `;

        // Reset declaration
        document.getElementById('declaration').value = "I hereby declared that the above information given by me is true to best of my Knowledge.";

        // Update preview to show empty state
        updatePreview();
    }
}

// Download as PDF - Improved Version with Auto-fit
function downloadPDF() {
    const resumeContent = document.getElementById('resume-preview');
    const name = document.getElementById('fullName').value || 'Resume';
    const fileName = name.replace(/[^a-z0-9]/gi, '_') + '_Resume.pdf';
    
    // Count content to determine if we need to scale
    const contentSize = calculateContentSize();
    
    // Check if html2pdf is available
    if (typeof html2pdf !== 'undefined') {
        // Using html2pdf.js library for better PDF generation
        const opt = {
            margin: contentSize.needsCompression ? [5, 5, 5, 5] : [6, 6, 6, 6],
            filename: fileName,
            image: { type: 'jpeg', quality: 1.0 },
            html2canvas: { 
                scale: 3,
                useCORS: true,
                letterRendering: true,
                windowHeight: contentSize.height,
                dpi: 300,
                scrollY: 0,
                scrollX: 0
            },
            jsPDF: { 
                unit: 'mm', 
                format: 'a4', 
                orientation: 'portrait',
                compress: false,
                precision: 16
            },
            pagebreak: { mode: 'avoid-all' }
        };
        
        // Clone and prepare the resume content
        const element = resumeContent.cloneNode(true);
        
        // Apply dynamic scaling CSS
        const styleEl = document.createElement('style');
        styleEl.textContent = `
            * { 
                font-size: ${contentSize.baseFontSize}px !important;
                line-height: ${contentSize.lineHeight} !important;
            }
            .resume-container {
                border: none !important;
            }
            .resume-content {
                padding: 15px 20px !important;
            }
            .resume-title { 
                font-size: ${contentSize.titleSize}px !important; 
                margin-bottom: ${contentSize.spacing}px !important;
                margin-top: 0 !important;
                padding-bottom: ${contentSize.spacing / 2}px !important;
                padding-top: 0 !important;
            }
            #preview-name { 
                font-size: ${contentSize.nameSize}px !important; 
                margin-bottom: ${contentSize.spacing / 3}px !important;
                margin-top: 0 !important;
            }
            #preview-profession { 
                font-size: ${contentSize.professionSize}px !important; 
                margin-bottom: ${contentSize.spacing / 2}px !important;
            }
            .section-title { 
                font-size: ${contentSize.sectionTitleSize}px !important; 
                padding: ${contentSize.spacing / 2}px ${contentSize.spacing}px !important;
                margin-bottom: ${contentSize.spacing}px !important;
            }
            .resume-section { 
                margin-bottom: ${contentSize.sectionSpacing}px !important; 
            }
            #preview-personal {
                margin-top: 0 !important;
                margin-bottom: ${contentSize.spacing / 2}px !important;
            }
            .qualification-table th, 
            .qualification-table td { 
                padding: ${contentSize.tablePadding}px !important;
                font-size: ${contentSize.tableSize}px !important;
            }
            ul li {
                padding: ${contentSize.spacing / 4}px 0 ${contentSize.spacing / 4}px 20px !important;
                font-size: ${contentSize.baseFontSize}px !important;
            }
            .info-grid {
                gap: ${contentSize.spacing / 2}px !important;
                font-size: ${contentSize.baseFontSize}px !important;
            }
            .signature-section {
                margin-top: ${contentSize.spacing}px !important;
            }
        `;
        element.insertBefore(styleEl, element.firstChild);
        
        // Show loading message
        const originalText = event.target.textContent;
        event.target.textContent = '⏳ Generating...';
        event.target.disabled = true;
        
        // Generate PDF
        html2pdf().set(opt).from(element).save().then(() => {
            event.target.textContent = originalText;
            event.target.disabled = false;
        }).catch(error => {
            console.error('PDF generation error:', error);
            event.target.textContent = originalText;
            event.target.disabled = false;
            alert('Error generating PDF. Please try again.');
        });
    } else {
        // Fallback to browser print
        printResume();
    }
}

// Calculate content size and determine scaling
function calculateContentSize() {
    const sections = document.querySelectorAll('.resume-section');
    const qualifications = document.querySelectorAll('.qualification-item');
    const skills = document.querySelectorAll('.skill-input');
    const experiences = document.querySelectorAll('.experience-item');
    
    // Count visible sections
    let visibleSections = 0;
    sections.forEach(section => {
        if (section.style.display !== 'none') {
            visibleSections++;
        }
    });
    
    // Count total items
    const totalItems = qualifications.length + skills.length + experiences.length;
    
    // Calculate complexity score (higher = more content)
    let complexityScore = visibleSections * 10 + totalItems * 2;
    
    // Get text content length
    const objective = document.getElementById('objective').value.length;
    const declaration = document.getElementById('declaration').value.length;
    complexityScore += (objective / 100) + (declaration / 100);
    
    // Determine scaling based on content
    let config = {
        scale: 2,
        baseFontSize: 14,
        titleSize: 32,
        nameSize: 28,
        professionSize: 18,
        sectionTitleSize: 17,
        tableSize: 13,
        spacing: 20,
        sectionSpacing: 20,
        tablePadding: 10,
        lineHeight: 1.4,
        needsCompression: false,
        height: window.innerHeight
    };
    
    // Adjust for heavy content (score > 100)
    if (complexityScore > 150) {
        config = {
            scale: 2.2,
            baseFontSize: 11,
            titleSize: 24,
            nameSize: 22,
            professionSize: 14,
            sectionTitleSize: 13,
            tableSize: 10,
            spacing: 12,
            sectionSpacing: 14,
            tablePadding: 6,
            lineHeight: 1.25,
            needsCompression: true,
            height: window.innerHeight * 1.5
        };
    } else if (complexityScore > 100) {
        config = {
            scale: 2.1,
            baseFontSize: 12,
            titleSize: 28,
            nameSize: 24,
            professionSize: 16,
            sectionTitleSize: 15,
            tableSize: 11,
            spacing: 15,
            sectionSpacing: 16,
            tablePadding: 8,
            lineHeight: 1.3,
            needsCompression: true,
            height: window.innerHeight * 1.3
        };
    } else if (complexityScore > 70) {
        config = {
            scale: 2,
            baseFontSize: 13,
            titleSize: 30,
            nameSize: 26,
            professionSize: 17,
            sectionTitleSize: 16,
            tableSize: 12,
            spacing: 17,
            sectionSpacing: 18,
            tablePadding: 9,
            lineHeight: 1.35,
            needsCompression: false,
            height: window.innerHeight * 1.2
        };
    } else {
        // Light content - use larger fonts
        config = {
            scale: 1.9,
            baseFontSize: 15,
            titleSize: 34,
            nameSize: 30,
            professionSize: 19,
            sectionTitleSize: 18,
            tableSize: 14,
            spacing: 22,
            sectionSpacing: 22,
            tablePadding: 11,
            lineHeight: 1.45,
            needsCompression: false,
            height: window.innerHeight
        };
    }
    
    return config;
}

// Print Resume (Fallback method) - Updated with auto-scaling
function printResume() {
    const resumeContent = document.getElementById('resume-preview');
    const contentSize = calculateContentSize();
    
    // Create a new window for printing
    const printWindow = window.open('', '', 'height=800,width=800');
    printWindow.document.write('<html><head><title>Resume</title>');
    printWindow.document.write('<style>');
    printWindow.document.write(`
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { 
            font-family: 'Segoe UI', Arial, sans-serif; 
            padding: ${contentSize.needsCompression ? 15 : 20}px;
            font-size: ${contentSize.baseFontSize}px;
            line-height: ${contentSize.lineHeight};
        }
        .resume-content {
            padding: 0 !important;
        }
        .resume-title { 
            text-align: center; 
            font-size: ${contentSize.titleSize}px; 
            margin-bottom: ${contentSize.spacing}px;
            margin-top: 0;
            border-bottom: 2px solid #000; 
            padding-bottom: ${contentSize.spacing / 2}px;
            padding-top: 0;
        }
        .resume-section { 
            margin-bottom: ${contentSize.sectionSpacing}px; 
            page-break-inside: avoid; 
        }
        #preview-personal {
            margin-top: 0 !important;
            margin-bottom: ${contentSize.spacing / 2}px;
        }
        #preview-name { 
            font-size: ${contentSize.nameSize}px; 
            margin-bottom: ${contentSize.spacing / 3}px;
            margin-top: 0;
        }
        #preview-profession { 
            font-size: ${contentSize.professionSize}px; 
            color: #555; 
            margin-bottom: ${contentSize.spacing / 2}px; 
        }
        #preview-address, #preview-contact { 
            font-size: ${contentSize.baseFontSize}px; 
            margin-bottom: ${contentSize.spacing / 4}px; 
            white-space: pre-line; 
        }
        .section-title { 
            background: #d0d0d0; 
            padding: ${contentSize.spacing / 2}px ${contentSize.spacing}px; 
            font-size: ${contentSize.sectionTitleSize}px; 
            margin-bottom: ${contentSize.spacing}px; 
            border-left: 4px solid #000; 
        }
        .qualification-table { 
            width: 100%; 
            border-collapse: collapse; 
            margin-top: ${contentSize.spacing / 2}px; 
        }
        .qualification-table th, .qualification-table td { 
            border: 1px solid #333; 
            padding: ${contentSize.tablePadding}px; 
            text-align: left;
            font-size: ${contentSize.tableSize}px;
        }
        .qualification-table th { background: #f0f0f0; font-weight: bold; }
        ul { list-style: none; padding-left: 0; }
        li { 
            padding: ${contentSize.spacing / 4}px 0 ${contentSize.spacing / 4}px 20px; 
            position: relative;
            font-size: ${contentSize.baseFontSize}px;
        }
        li:before { content: "•"; position: absolute; left: 5px; font-weight: bold; }
        .info-grid { 
            display: grid; 
            grid-template-columns: auto 20px auto; 
            gap: ${contentSize.spacing / 2}px;
            font-size: ${contentSize.baseFontSize}px;
        }
        .signature-section { 
            margin-top: ${contentSize.spacing}px; 
            display: flex; 
            justify-content: space-between;
            font-size: ${contentSize.baseFontSize}px;
        }
        @media print {
            body { padding: 10px; }
            @page { 
                size: A4; 
                margin: 8mm; 
            }
        }
    `);
    printWindow.document.write('</style>');
    printWindow.document.write('</head><body>');
    printWindow.document.write(resumeContent.innerHTML);
    printWindow.document.write('</body></html>');
    printWindow.document.close();
    
    // Wait for content to load then print
    setTimeout(() => {
        printWindow.print();
    }, 250);
}

// Direct Print Function - Optimized for high quality printing
function printResumeDirect() {
    const resumeContent = document.getElementById('resume-preview');
    const contentSize = calculateContentSize();
    
    // Create a new window for printing
    const printWindow = window.open('', '_blank', 'width=800,height=1000');
    
    printWindow.document.write(`
<!DOCTYPE html>
<html>
<head>
    <title>Resume - Print</title>
    <style>
        * { 
            margin: 0; 
            padding: 0; 
            box-sizing: border-box; 
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
        }
        body { 
            font-family: 'Segoe UI', 'Arial', sans-serif; 
            background: white;
            padding: 0;
        }
        .print-container {
            width: 210mm;
            min-height: 297mm;
            padding: 15mm;
            margin: 0 auto;
            background: white;
        }
        .resume-title { 
            text-align: center; 
            font-size: ${contentSize.titleSize}px; 
            margin-bottom: ${contentSize.spacing}px;
            margin-top: 0;
            border-bottom: 2px solid #000; 
            padding-bottom: ${contentSize.spacing / 2}px;
            font-weight: bold;
        }
        .resume-section { 
            margin-bottom: ${contentSize.sectionSpacing}px; 
            page-break-inside: avoid; 
        }
        #preview-personal {
            margin-top: 0;
            margin-bottom: ${contentSize.spacing}px;
        }
        #preview-name { 
            font-size: ${contentSize.nameSize}px; 
            margin-bottom: ${contentSize.spacing / 3}px;
            font-weight: bold;
        }
        #preview-profession { 
            font-size: ${contentSize.professionSize}px; 
            color: #333; 
            margin-bottom: ${contentSize.spacing / 2}px; 
        }
        #preview-address, #preview-contact { 
            font-size: ${contentSize.baseFontSize}px; 
            margin-bottom: 3px; 
            white-space: pre-line;
            line-height: ${contentSize.lineHeight};
        }
        .section-title { 
            background: #d0d0d0; 
            padding: ${contentSize.spacing / 2}px ${contentSize.spacing}px; 
            font-size: ${contentSize.sectionTitleSize}px; 
            margin-bottom: ${contentSize.spacing}px; 
            border-left: 4px solid #000;
            font-weight: bold;
        }
        .qualification-table { 
            width: 100%; 
            border-collapse: collapse; 
            margin-top: 5px; 
        }
        .qualification-table th, 
        .qualification-table td { 
            border: 1px solid #333; 
            padding: ${contentSize.tablePadding}px; 
            text-align: left;
            font-size: ${contentSize.tableSize}px;
        }
        .qualification-table th { 
            background: #f0f0f0; 
            font-weight: bold; 
        }
        ul { 
            list-style: none; 
            padding-left: 0; 
            margin: 0;
        }
        li { 
            padding: 3px 0 3px 20px; 
            position: relative;
            font-size: ${contentSize.baseFontSize}px;
            line-height: ${contentSize.lineHeight};
        }
        li:before { 
            content: "•"; 
            position: absolute; 
            left: 5px; 
            font-weight: bold; 
        }
        .info-grid { 
            display: grid; 
            grid-template-columns: auto 20px auto; 
            gap: ${contentSize.spacing / 2}px;
            font-size: ${contentSize.baseFontSize}px;
            line-height: 1.6;
        }
        .signature-section { 
            margin-top: ${contentSize.spacing}px; 
            display: flex; 
            justify-content: space-between;
            font-size: ${contentSize.baseFontSize}px;
        }
        @media print {
            body { 
                margin: 0;
                padding: 0;
            }
            .print-container {
                width: 100%;
                padding: 10mm;
            }
            @page { 
                size: A4 portrait;
                margin: 0;
            }
        }
        @media screen {
            body {
                background: #f0f0f0;
                padding: 20px;
            }
        }
    </style>
</head>
<body>
    <div class="print-container">
        ${resumeContent.innerHTML}
    </div>
</body>
</html>
    `);
    
    printWindow.document.close();
    
    // Auto-print after content loads
    printWindow.onload = function() {
        setTimeout(() => {
            printWindow.focus();
            printWindow.print();
        }, 500);
    };
}

// Auto-update preview on input (optional - comment out if you prefer manual update)
document.addEventListener('DOMContentLoaded', function() {
    // Initial preview update
    updatePreview();
    
    // Optional: Auto-update on any input change
    // Uncomment the following lines to enable real-time preview
    /*
    document.querySelectorAll('input, textarea, select').forEach(field => {
        field.addEventListener('input', updatePreview);
        field.addEventListener('change', updatePreview);
    });
    */
});

// Add CSS for remove buttons
const style = document.createElement('style');
style.textContent = `
    .btn-remove {
        background: #dc3545;
        color: white;
        border: none;
        padding: 8px 15px;
        border-radius: 5px;
        cursor: pointer;
        font-size: 12px;
        margin-top: 5px;
        transition: all 0.3s;
    }
    .btn-remove:hover {
        background: #c82333;
        transform: translateY(-1px);
    }
    .advanced-buttons {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 10px;
        margin-top: 10px;
    }
    .btn-save, .btn-load, .btn-export, .btn-import {
        background: #17a2b8;
        color: white;
        border: none;
        padding: 12px 20px;
        border-radius: 8px;
        cursor: pointer;
        font-size: 14px;
        font-weight: 600;
        transition: all 0.3s;
        text-align: center;
        display: block;
    }
    .btn-save:hover, .btn-load:hover, .btn-export:hover, .btn-import:hover {
        background: #138496;
        transform: translateY(-2px);
        box-shadow: 0 4px 12px rgba(23, 162, 184, 0.4);
    }
    .btn-save {
        background: #28a745;
    }
    .btn-save:hover {
        background: #218838;
        box-shadow: 0 4px 12px rgba(40, 167, 69, 0.4);
    }
    .btn-export {
        background: #ffc107;
        color: #333;
    }
    .btn-export:hover {
        background: #e0a800;
        box-shadow: 0 4px 12px rgba(255, 193, 7, 0.4);
    }
    .btn-import {
        background: #6f42c1;
    }
    .btn-import:hover {
        background: #5a32a3;
        box-shadow: 0 4px 12px rgba(111, 66, 193, 0.4);
    }
    .btn-print {
        background: #fd7e14;
        color: white;
        border: none;
        padding: 12px 25px;
        border-radius: 8px;
        cursor: pointer;
        font-size: 14px;
        font-weight: bold;
        transition: all 0.3s;
    }
    .btn-print:hover {
        background: #e8590c;
        transform: translateY(-2px);
        box-shadow: 0 4px 12px rgba(253, 126, 20, 0.4);
    }
    .preview-actions {
        display: flex;
        gap: 10px;
    }
`;
document.head.appendChild(style);

// ============================================
// SAVE, LOAD, EXPORT, IMPORT FUNCTIONS
// ============================================

// Collect all form data
function collectFormData() {
    const formData = {
        version: "1.0",
        timestamp: new Date().toISOString(),
        personalInfo: {
            fullName: document.getElementById('fullName').value,
            profession: document.getElementById('profession').value,
            address1: document.getElementById('address1').value,
            address2: document.getElementById('address2').value,
            city: document.getElementById('city').value,
            mobile: document.getElementById('mobile').value,
            email: document.getElementById('email').value
        },
        objective: document.getElementById('objective').value,
        qualifications: [],
        skills: [],
        experience: [],
        personalDetails: {
            fatherName: document.getElementById('fatherName').value,
            dob: document.getElementById('dob').value,
            language: document.getElementById('language').value,
            gender: document.getElementById('gender').value,
            nationality: document.getElementById('nationality').value,
            maritalStatus: document.getElementById('maritalStatus').value
        },
        declaration: {
            text: document.getElementById('declaration').value,
            place: document.getElementById('place').value
        }
    };

    // Collect qualifications
    document.querySelectorAll('.qualification-item').forEach(item => {
        formData.qualifications.push({
            name: item.querySelector('.qual-name').value,
            university: item.querySelector('.qual-university').value,
            year: item.querySelector('.qual-year').value,
            percentage: item.querySelector('.qual-percentage').value
        });
    });

    // Collect skills
    document.querySelectorAll('.skill-input').forEach(input => {
        if (input.value.trim()) {
            formData.skills.push(input.value.trim());
        }
    });

    // Collect experience
    document.querySelectorAll('.experience-item').forEach(item => {
        formData.experience.push({
            duration: item.querySelector('.exp-duration').value,
            company: item.querySelector('.exp-company').value
        });
    });

    return formData;
}

// Populate form with data
function populateFormData(data) {
    if (!data) return;

    // Personal Info
    if (data.personalInfo) {
        document.getElementById('fullName').value = data.personalInfo.fullName || '';
        document.getElementById('profession').value = data.personalInfo.profession || '';
        document.getElementById('address1').value = data.personalInfo.address1 || '';
        document.getElementById('address2').value = data.personalInfo.address2 || '';
        document.getElementById('city').value = data.personalInfo.city || '';
        document.getElementById('mobile').value = data.personalInfo.mobile || '';
        document.getElementById('email').value = data.personalInfo.email || '';
    }

    // Objective
    document.getElementById('objective').value = data.objective || '';

    // Qualifications
    const qualContainer = document.getElementById('qualifications-container');
    qualContainer.innerHTML = '';
    if (data.qualifications && data.qualifications.length > 0) {
        data.qualifications.forEach(qual => {
            const newItem = document.createElement('div');
            newItem.className = 'qualification-item';
            newItem.innerHTML = `
                <input type="text" placeholder="Qualification" class="qual-name" value="${qual.name || ''}">
                <input type="text" placeholder="University/Board" class="qual-university" value="${qual.university || ''}">
                <input type="text" placeholder="Year" class="qual-year" value="${qual.year || ''}">
                <input type="text" placeholder="Percentage/CGPA" class="qual-percentage" value="${qual.percentage || ''}">
                <button type="button" class="btn-remove" onclick="removeElement(this)">Remove</button>
            `;
            qualContainer.appendChild(newItem);
        });
    } else {
        addQualification();
    }

    // Skills
    const skillsContainer = document.getElementById('skills-container');
    skillsContainer.innerHTML = '';
    if (data.skills && data.skills.length > 0) {
        data.skills.forEach(skill => {
            const newInput = document.createElement('input');
            newInput.type = 'text';
            newInput.className = 'skill-input';
            newInput.value = skill;
            skillsContainer.appendChild(newInput);
        });
    } else {
        const newInput = document.createElement('input');
        newInput.type = 'text';
        newInput.className = 'skill-input';
        newInput.placeholder = 'Skill';
        skillsContainer.appendChild(newInput);
    }

    // Experience
    const expContainer = document.getElementById('experience-container');
    expContainer.innerHTML = '';
    if (data.experience && data.experience.length > 0) {
        data.experience.forEach(exp => {
            const newItem = document.createElement('div');
            newItem.className = 'experience-item';
            newItem.innerHTML = `
                <input type="text" placeholder="Duration" class="exp-duration" value="${exp.duration || ''}">
                <input type="text" placeholder="Company Name" class="exp-company" value="${exp.company || ''}">
                <button type="button" class="btn-remove" onclick="removeElement(this)">Remove</button>
            `;
            expContainer.appendChild(newItem);
        });
    } else {
        addExperience();
    }

    // Personal Details
    if (data.personalDetails) {
        document.getElementById('fatherName').value = data.personalDetails.fatherName || '';
        document.getElementById('dob').value = data.personalDetails.dob || '';
        document.getElementById('language').value = data.personalDetails.language || '';
        document.getElementById('gender').value = data.personalDetails.gender || '';
        document.getElementById('nationality').value = data.personalDetails.nationality || '';
        document.getElementById('maritalStatus').value = data.personalDetails.maritalStatus || '';
    }

    // Declaration
    if (data.declaration) {
        document.getElementById('declaration').value = data.declaration.text || '';
        document.getElementById('place').value = data.declaration.place || '';
    }

    // Update preview after loading
    updatePreview();
}

// Save Resume to localStorage
function saveResume() {
    try {
        const formData = collectFormData();
        localStorage.setItem('resumeData', JSON.stringify(formData));
        alert('✅ Resume saved successfully to browser!\\n\\nYou can load it anytime from this browser.');
    } catch (error) {
        alert('❌ Error saving resume: ' + error.message);
    }
}

// Load Resume from localStorage
function loadResume() {
    try {
        const savedData = localStorage.getItem('resumeData');
        if (savedData) {
            const data = JSON.parse(savedData);
            populateFormData(data);
            alert('✅ Resume loaded successfully!');
        } else {
            alert('ℹ️ No saved resume found in browser.\\n\\nPlease save a resume first or import a JSON file.');
        }
    } catch (error) {
        alert('❌ Error loading resume: ' + error.message);
    }
}

// Export Resume as JSON file
function exportJSON() {
    try {
        const formData = collectFormData();
        const jsonString = JSON.stringify(formData, null, 2);
        const blob = new Blob([jsonString], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        
        const a = document.createElement('a');
        a.href = url;
        const fileName = (formData.personalInfo.fullName || 'Resume').replace(/[^a-z0-9]/gi, '_');
        a.download = `${fileName}_Resume_Data.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        alert('✅ Resume exported as JSON file!\\n\\nYou can import this file anytime to restore your data.');
    } catch (error) {
        alert('❌ Error exporting JSON: ' + error.message);
    }
}

// Import Resume from JSON file
function importJSON(event) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            const data = JSON.parse(e.target.result);
            populateFormData(data);
            alert('✅ Resume imported successfully from JSON file!');
        } catch (error) {
            alert('❌ Error importing JSON: ' + error.message + '\\n\\nPlease make sure the file is a valid JSON file.');
        }
    };
    reader.readAsText(file);
    
    // Reset file input
    event.target.value = '';
}
