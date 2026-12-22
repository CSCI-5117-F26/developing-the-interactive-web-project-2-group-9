<script>
	import { onDestroy } from 'svelte';
    // Note to reader -- I've gone _overboard_ with using svelte solutions to manage the data.
    
	
	// loaded polyfill in hooks.client.ts so it's loaded client-sde only.
	import { toast } from 'svelte-sonner';
	// @ts-ignore
	import Page from '../../routes/+page.svelte';

    let video = $state();
    let stream = $state();
    let photo_taken = $state(false);
	
	// when stream is running and it to the video
	$effect(()=>{
		if (stream && video) {
			// save the associated stream so I can tear it down properly
			let stream_used = $state.snapshot(stream) //@ts-ignore
			video.srcObject = stream_used; //@ts-ignore
			video.play();
		}
	})

	// tracking aspect ratio
	let width = $state(320);
	// compute height from data (set to undefined if we don't know)
	let height = $derived.by(()=>{ //@ts-ignore
		if (video && video.videoHeight && video.videoWidth) { //@ts-ignore
			return video.videoHeight / (video.videoWidth/width);
		} else {
			return undefined
		}
	});
	

    async function start_camera() {
		try {
			stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false })
		} catch (err) {
			toast.error(`An error occurred: ${err}`)
		}
	}

	function stop_camera() {
		if (stream) {//@ts-ignore
			for (let track of stream.getTracks()) {
				track.stop()
			}
			stream = null;
		}
	}
	onDestroy(stop_camera)

    function retake_photo() {
        photo_taken = false
    }

	// derived with nullish fallback
    //@ts-ignore
	let videoDevice = $derived(stream?.getVideoTracks()[0])
	// ternary -- not my favorite...
	let captureDevice = $derived(videoDevice ? new ImageCapture(videoDevice) : null)

	// a list of photos is kind of madness, but it's _fine_.

	//@ts-ignore
    let photo = $state();
    let files = $state()
	async function take_photo() {
		if (captureDevice) {
			const blob = await captureDevice.takePhoto()
			const url = URL.createObjectURL(blob)
            photo = {blob, url}
            photo_taken = true;
		}
	}

    // @ts-ignore
    async function convertBlobToJpeg(blob, quality = 0.9) {
    const image_bitmap = await createImageBitmap(blob);

    const canvas = document.createElement('canvas');
    canvas.width = image_bitmap.width;
    canvas.height = image_bitmap.height;

    const ctx = canvas.getContext('2d');
    // @ts-ignore
    ctx.drawImage(image_bitmap, 0, 0);
    image_bitmap.close();

    return new Promise((resolve, reject) => {
        canvas.toBlob(
        (jpegBlob) => {
            if (jpegBlob) {
            resolve(jpegBlob);
            } else {
            reject(new Error('Canvas toBlob conversion failed.'));
            }
        },
        'image/jpeg',
        quality
        );
    });
    }

    export async function get_photo() {
        if (files) {
            return files?.[0];
        }
        if (photo) {
            let jpeg_blob;
            if (photo.blob.type == 'image/jpeg') {
                jpeg_blob = photo.blob;
            } else {
                jpeg_blob = await convertBlobToJpeg(photo.blob, 0.75);
            }
            return new File([jpeg_blob], 'review_photo.jpg', {
                type: 'image/jpeg',
                lastModified: Date.now(),
            });
        }
        return null;
    }

</script>


<div class="camera">
    {#if photo_taken}
        <img src={photo.url} alt='User taken photo'>
        <button onclick={retake_photo}>Retake Photo</button>
    {:else}
        {#if stream}
            <video bind:this={video} width={width} height={height}>Video stream not available.</video>
            <br>
            <button onclick={take_photo}>Take photo</button>
        {:else}
            <div class="stack">
                <span>
                    <input id="file_up" type="file" bind:files={files}>
                </span>
                <span>
                    <p>Or</p>
                </span>
                <span>
                    <button onclick={start_camera}>Start Capture</button>
                </span>
            </div>
        {/if}
    {/if}
    
</div>

<style>
    .camera button {
		background-color: #7f5539;
		color: white;
		border: none;
		border-radius: 4px;
		padding: 0.4em 0.8em;
		cursor: pointer;
		align-self: flex-start;
	}

    .stack {
        width: 100%;
        aspect-ratio: 4 / 3;
        margin: 0 0 1.25rem;
        overflow: hidden;
        display: flex;
        flex-direction: column;
        justify-content: center; /* Centers items vertically in the container */
        align-items: center;
        gap: 1rem;
        height: 30vh;
        background-color: var(--cream);
        border: 2px solid var(--sand);
        border-radius: var(--radius);
        color: var(--brown);
    }

    .stack span {
        flex: 1;
        display: flex;
        align-items: center;
    }
</style>