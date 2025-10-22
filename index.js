import { pipeline, env } from 'https://cdn.jsdelivr.net/npm/@xenova/transformers@2.6.0';

// Since we will download the model from the Hugging Face Hub, we can skip the local model check
env.allowLocalModels = false;

// Reference the elements that we will need
const status = document.getElementById('status');
const fileUpload = document.getElementById('file-upload');
const imageContainer = document.getElementById('image-container');
const tagsContainer = document.getElementById('tags-container');

// Color palette - baby pink and baby blue
const colors = ['#FFB6C1', '#89CFF0'];
let uniqueLabels = new Set();

// Create a new object detection pipeline
status.textContent = 'Loading model...';
const detector = await pipeline('object-detection', 'Xenova/detr-resnet-50');
status.textContent = 'Ready';

fileUpload.addEventListener('change', function (e) {
    const file = e.target.files[0];
    if (!file) {
        return;
    }

    const reader = new FileReader();

    // Set up a callback when the file is loaded
    reader.onload = function (e2) {
        imageContainer.innerHTML = '';
        tagsContainer.innerHTML = '';
        uniqueLabels.clear();
        const image = document.createElement('img');
        image.src = e2.target.result;
        imageContainer.appendChild(image);
        detect(image);
    };
    reader.readAsDataURL(file);
});


// Detect objects in the image
async function detect(img) {
    status.textContent = 'Brewing...';
    const output = await detector(img.src, {
        threshold: 0.5,
        percentage: true,
    });
    status.textContent = '';
    output.forEach((detection, index) => renderBox(detection, index));
}

// Render a bounding box and label on the image
function renderBox({ box, label }, index) {
    const { xmax, xmin, ymax, ymin } = box;

    // Alternate between baby pink and baby blue
    const color = colors[index % colors.length];

    // Draw the box
    const boxElement = document.createElement('div');
    boxElement.className = 'bounding-box';
    Object.assign(boxElement.style, {
        borderColor: color,
        left: 100 * xmin + '%',
        top: 100 * ymin + '%',
        width: 100 * (xmax - xmin) + '%',
        height: 100 * (ymax - ymin) + '%',
    })

    imageContainer.appendChild(boxElement);

    // Add tag to horizontal tag list (only if not duplicate)
    if (!uniqueLabels.has(label)) {
        uniqueLabels.add(label);
        const tagElement = document.createElement('span');
        tagElement.textContent = label;
        tagElement.className = 'tag';
        tagElement.style.backgroundColor = color;
        tagsContainer.appendChild(tagElement);
    }
}