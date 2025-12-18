const imageInput = document.getElementById('image-input');
const canvas = document.getElementById('image-canvas');
const ctx = canvas.getContext('2d');
const placeholder = document.querySelector('.placeholder');
const filtersContainer = document.querySelector('.filters');
const resetBtn = document.getElementById('reset-btn');
const downloadBtn = document.getElementById('download-btn');
const rotateLeftBtn = document.getElementById('rotate-left-btn');
const rotateRightBtn = document.getElementById('rotate-right-btn');

let img = new Image();
let rotation = 0;
let filterValues = {};

// Define filters with added ones (blur, opacity, etc.)
const filters = [
  { name: 'Brightness', property: 'brightness', min: 0, max: 200, default: 100, unit: '%' },
  { name: 'Contrast', property: 'contrast', min: 0, max: 200, default: 100, unit: '%' },
  { name: 'Saturation', property: 'saturate', min: 0, max: 200, default: 100, unit: '%' },
  { name: 'Hue Rotate', property: 'hue-rotate', min: 0, max: 360, default: 0, unit: 'deg' },
  { name: 'Grayscale', property: 'grayscale', min: 0, max: 100, default: 0, unit: '%' },
  { name: 'Sepia', property: 'sepia', min: 0, max: 100, default: 0, unit: '%' },
  { name: 'Invert', property: 'invert', min: 0, max: 100, default: 0, unit: '%' },
  { name: 'Blur', property: 'blur', min: 0, max: 10, default: 0, unit: 'px' }, // Added
  { name: 'Opacity', property: 'opacity', min: 0, max: 100, default: 100, unit: '%' } // Added
];

// Create filter sliders dynamically
filters.forEach(filter => {
  const filterDiv = document.createElement('div');
  filterDiv.classList.add('filter');

  const label = document.createElement('label');
  label.textContent = filter.name;

  const valueSpan = document.createElement('span');
  valueSpan.textContent = filter.default + filter.unit;

  const input = document.createElement('input');
  input.type = 'range';
  input.min = filter.min;
  input.max = filter.max;
  input.value = filter.default;

  label.appendChild(valueSpan);
  filterDiv.appendChild(label);
  filterDiv.appendChild(input);

  filtersContainer.appendChild(filterDiv);

  filterValues[filter.property] = filter.default;

  input.addEventListener('input', () => {
    filterValues[filter.property] = input.value;
    valueSpan.textContent = input.value + filter.unit;
    drawImage();
  });
});

// Image upload handler
imageInput.addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (file) {
    const reader = new FileReader();
    reader.onload = (event) => {
      img.src = event.target.result;
      img.onload = () => {
        placeholder.style.display = 'none';
        canvas.style.display = 'block';
        adjustCanvasSize();
        drawImage();
      };
    };
    reader.readAsDataURL(file);
  }
});

// Adjust canvas to fit image
function adjustCanvasSize() {
  canvas.width = img.width;
  canvas.height = img.height;
}

// Draw image with filters and rotation
function drawImage() {
  ctx.save();
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Apply rotation
  ctx.translate(canvas.width / 2, canvas.height / 2);
  ctx.rotate((rotation * Math.PI) / 180);
  ctx.translate(-canvas.width / 2, -canvas.height / 2);

  // Apply filters
  let filterString = '';
  for (const prop in filterValues) {
    filterString += `${prop}(${filterValues[prop]}${filters.find(f => f.property === prop).unit}) `;
  }
  ctx.filter = filterString.trim() || 'none';

  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  ctx.restore();
}

// Reset
resetBtn.addEventListener('click', () => {
  filters.forEach(filter => {
    filterValues[filter.property] = filter.default;
    const input = filtersContainer.querySelector(`input[value="${filter.default}"]`); // Reset sliders
    if (input) input.value = filter.default;
    const span = input.previousSibling.querySelector('span');
    span.textContent = filter.default + filter.unit;
  });
  rotation = 0;
  drawImage();
});

// Download
downloadBtn.addEventListener('click', () => {
  const link = document.createElement('a');
  link.download = 'edited-image.png';
  link.href = canvas.toDataURL('image/png');
  link.click();
});

// Rotate left/right (added feature)
rotateLeftBtn.addEventListener('click', () => {
  rotation -= 90;
  drawImage();
});

rotateRightBtn.addEventListener('click', () => {
  rotation += 90;
  drawImage();
});

// For sharpen, we can add a button if needed, but for now, it's not in filters (requires convolution matrix)
// Example for sharpen: applyConvolution([0, -1, 0, -1, 5, -1, 0, -1, 0]);
function applyConvolution(matrix) {
  // Implement if you want to add a sharpen button
}